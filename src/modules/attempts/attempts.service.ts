import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Inject } from "@nestjs/common";
import { Cache } from "cache-manager";
import { Attempt, AttemptStatus } from "./entities/attempt.entity";
import {
  AttemptAnswer,
  QuestionStatus,
} from "./entities/attempt-answer.entity";
import { Test } from "../tests/entities/test.entity";
import { TestQuestion } from "../tests/entities/test-question.entity";
import { Question } from "../questions/entities/question.entity";
import { ResultsService } from "../results/results.service";
import { LeaderboardService } from "../leaderboard/leaderboard.service";
import { SaveAnswerDto } from "./dto/save-answer.dto";

const ATTEMPT_CACHE_PREFIX = "attempt:";
const TIMER_CACHE_PREFIX = "timer:";
const CACHE_TTL = 86400; // 24 hours

@Injectable()
export class AttemptsService {
  constructor(
    @InjectRepository(Attempt)
    private readonly attemptRepository: Repository<Attempt>,
    @InjectRepository(AttemptAnswer)
    private readonly answerRepository: Repository<AttemptAnswer>,
    @InjectRepository(Test)
    private readonly testRepository: Repository<Test>,
    @InjectRepository(TestQuestion)
    private readonly testQuestionRepository: Repository<TestQuestion>,
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
    private readonly resultsService: ResultsService,
    private readonly leaderboardService: LeaderboardService,
    private readonly dataSource: DataSource,
  ) {}

  // ---- Start Test ----
  async startAttempt(testId: string, userId: string, ipAddress: string) {
    // Validate test exists and is available
    const test = await this.testRepository.findOne({
      where: { id: testId },
      relations: [
        "sections",
        "sections.testQuestions",
        "sections.testQuestions.question",
        "sections.testQuestions.question.options",
      ],
    });

    if (!test) throw new NotFoundException("Test not found.");
    if (test.status !== "published")
      throw new ForbiddenException("Test is not available.");

    const now = new Date();
    if (test.availableFrom && now < test.availableFrom) {
      throw new ForbiddenException("Test has not started yet.");
    }
    if (test.availableTo && now > test.availableTo) {
      throw new ForbiddenException("Test has expired.");
    }

    // Check if already in-progress
    const existingAttempt = await this.attemptRepository.findOne({
      where: { userId, testId, status: AttemptStatus.IN_PROGRESS },
    });
    if (existingAttempt) {
      return this.getAttemptState(existingAttempt.id, userId);
    }

    // Check attempt limits
    if (test.maxAttempts) {
      const attemptCount = await this.attemptRepository.count({
        where: { userId, testId },
      });
      if (attemptCount >= test.maxAttempts) {
        throw new ForbiddenException(
          `Maximum ${test.maxAttempts} attempt(s) allowed for this test.`,
        );
      }
    }

    // Check paused attempt
    const pausedAttempt = await this.attemptRepository.findOne({
      where: { userId, testId, status: AttemptStatus.PAUSED },
    });
    if (pausedAttempt) {
      return this.getAttemptState(pausedAttempt.id, userId);
    }

    // Create new attempt
    return this.dataSource.transaction(async (manager) => {
      const timeRemaining = test.duration * 60; // seconds

      const attempt = manager.create(Attempt, {
        userId,
        testId,
        status: AttemptStatus.IN_PROGRESS,
        timeRemaining,
        ipAddress,
        startedAt: new Date(),
      });
      const savedAttempt = await manager.save(attempt);

      // Pre-create answer rows for all questions (not_visited)
      const questions = test.sections
        .flatMap((s) => s.testQuestions)
        .sort((a, b) => a.orderIndex - b.orderIndex);

      const answers = questions.map((tq) =>
        manager.create(AttemptAnswer, {
          attemptId: savedAttempt.id,
          questionId: tq.questionId,
          status: QuestionStatus.NOT_VISITED,
        }),
      );
      await manager.save(answers);

      // Cache timer in Redis
      await this.cacheManager.set(
        `${TIMER_CACHE_PREFIX}${savedAttempt.id}`,
        timeRemaining,
        CACHE_TTL,
      );

      return this.formatAttemptState(savedAttempt, test, answers);
    });
  }

  // ---- Get Attempt State ----
  async getAttemptState(attemptId: string, userId: string) {
    // Try cache first
    const cached = await this.cacheManager.get<any>(
      `${ATTEMPT_CACHE_PREFIX}${attemptId}`,
    );

    const attempt = await this.attemptRepository.findOne({
      where: { id: attemptId, userId },
    });
    if (!attempt) throw new NotFoundException("Attempt not found.");
    if (attempt.status === AttemptStatus.SUBMITTED) {
      throw new ForbiddenException("This attempt has already been submitted.");
    }

    const test = await this.testRepository.findOne({
      where: { id: attempt.testId },
      relations: [
        "sections",
        "sections.testQuestions",
        "sections.testQuestions.question",
        "sections.testQuestions.question.options",
      ],
    });

    const answers = await this.answerRepository.find({ where: { attemptId } });

    // Get server-side time remaining
    const cachedTime = await this.cacheManager.get<number>(
      `${TIMER_CACHE_PREFIX}${attemptId}`,
    );
    const timeRemaining = cachedTime ?? attempt.timeRemaining;

    return this.formatAttemptState(attempt, test, answers, timeRemaining);
  }

  // ---- Save Answer (Server-authoritative) ----
  async saveAnswer(attemptId: string, userId: string, dto: SaveAnswerDto) {
    const attempt = await this.validateActiveAttempt(attemptId, userId);

    const { questionId, selectedOptionId, status, timeSpent } = dto;

    // Validate question belongs to this test
    const testQuestion = await this.testQuestionRepository.findOne({
      where: { testId: attempt.testId, questionId },
    });
    if (!testQuestion)
      throw new BadRequestException("Question does not belong to this test.");

    // Upsert answer
    await this.answerRepository.upsert(
      {
        attemptId,
        questionId,
        selectedOptionId: selectedOptionId || null,
        status: status as QuestionStatus,
        timeSpent,
        answeredAt: selectedOptionId ? new Date() : null,
        flagged:
          status === QuestionStatus.MARKED ||
          status === QuestionStatus.ANSWERED_MARKED,
        updatedAt: new Date(),
      },
      { conflictPaths: ["attemptId", "questionId"] },
    );

    // Update server time
    const currentTime = await this.cacheManager.get<number>(
      `${TIMER_CACHE_PREFIX}${attemptId}`,
    );
    if (currentTime) {
      await this.cacheManager.set(
        `${TIMER_CACHE_PREFIX}${attemptId}`,
        Math.max(0, currentTime - timeSpent),
        CACHE_TTL,
      );
    }

    return { saved: true, timestamp: Date.now() };
  }

  // ---- Pause Attempt ----
  async pauseAttempt(attemptId: string, userId: string) {
    const attempt = await this.validateActiveAttempt(attemptId, userId);

    const test = await this.testRepository.findOne({
      where: { id: attempt.testId },
    });
    if (!test?.pauseAllowed)
      throw new ForbiddenException("Pausing is not allowed for this test.");

    if (attempt.totalPauses >= test.maxPauses) {
      throw new ForbiddenException(
        `Maximum ${test.maxPauses} pause(s) allowed.`,
      );
    }

    // Persist current time from Redis
    const timeRemaining = await this.cacheManager.get<number>(
      `${TIMER_CACHE_PREFIX}${attemptId}`,
    );

    await this.attemptRepository.update(attemptId, {
      status: AttemptStatus.PAUSED,
      pausedAt: new Date(),
      timeRemaining: timeRemaining ?? attempt.timeRemaining,
      totalPauses: attempt.totalPauses + 1,
    });

    return { paused: true };
  }

  // ---- Resume Attempt ----
  async resumeAttempt(attemptId: string, userId: string) {
    const attempt = await this.attemptRepository.findOne({
      where: { id: attemptId, userId, status: AttemptStatus.PAUSED },
    });
    if (!attempt) throw new NotFoundException("Paused attempt not found.");

    await this.attemptRepository.update(attemptId, {
      status: AttemptStatus.IN_PROGRESS,
      resumedAt: new Date(),
    });

    // Restore Redis timer
    await this.cacheManager.set(
      `${TIMER_CACHE_PREFIX}${attemptId}`,
      attempt.timeRemaining,
      CACHE_TTL,
    );

    return { resumed: true, timeRemaining: attempt.timeRemaining };
  }

  // ---- Submit Attempt ----
  async submitAttempt(attemptId: string, userId: string) {
    const attempt = await this.attemptRepository.findOne({
      where: { id: attemptId, userId },
    });
    if (!attempt) throw new NotFoundException("Attempt not found.");
    if (attempt.status === AttemptStatus.SUBMITTED) {
      throw new ConflictException("Attempt already submitted.");
    }

    const timeRemaining = await this.cacheManager.get<number>(
      `${TIMER_CACHE_PREFIX}${attemptId}`,
    );
    const test = await this.testRepository.findOne({
      where: { id: attempt.testId },
    });
    const timeSpent = test.duration * 60 - (timeRemaining ?? 0);

    // Mark submitted
    await this.attemptRepository.update(attemptId, {
      status: AttemptStatus.SUBMITTED,
      submittedAt: new Date(),
      timeSpent,
      timeRemaining: timeRemaining ?? 0,
    });

    // Clear Redis timer
    await this.cacheManager.del(`${TIMER_CACHE_PREFIX}${attemptId}`);

    // Calculate result asynchronously
    const result = await this.resultsService.calculateResult(attemptId);

    // Update leaderboard
    await this.leaderboardService.updateLeaderboard(attemptId, result);

    return { submitted: true, attemptId };
  }

  // ---- Helpers ----
  private async validateActiveAttempt(
    attemptId: string,
    userId: string,
  ): Promise<Attempt> {
    const attempt = await this.attemptRepository.findOne({
      where: { id: attemptId, userId },
    });

    if (!attempt) throw new NotFoundException("Attempt not found.");
    if (attempt.status !== AttemptStatus.IN_PROGRESS) {
      throw new ForbiddenException("Attempt is not active.");
    }
    return attempt;
  }

  private formatAttemptState(
    attempt: Attempt,
    test: Test,
    answers: AttemptAnswer[],
    timeRemaining?: number,
  ) {
    const questions = test.sections
      ?.flatMap((s) => s.testQuestions ?? [])
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((tq) => ({
        questionId: tq.questionId,
        orderIndex: tq.orderIndex,
        marks: tq.marks ?? tq.question?.marks,
        negativeMarks: tq.negativeMarks ?? tq.question?.negativeMarks,
        question: {
          questionText: tq.question?.questionText,
          questionImage: tq.question?.questionImage,
          options: tq.question?.options.map((opt) => ({
            id: opt.id,
            label: opt.label,
            text: opt.optionText,
            image: opt.optionImage,
          })),
          difficulty: tq.question?.difficulty,
        },
      }));

    return {
      attemptId: attempt.id,
      testId: attempt.testId,
      testName: test.title,
      status: attempt.status,
      timeRemaining: timeRemaining ?? attempt.timeRemaining,
      pauseAllowed: test.pauseAllowed,
      maxPauses: test.maxPauses,
      totalPauses: attempt.totalPauses,
      questions: questions ?? [],
      answers: answers.map((a) => ({
        questionId: a.questionId,
        selectedOptionId: a.selectedOptionId,
        status: a.status,
        flagged: a.flagged,
      })),
    };
  }
}
