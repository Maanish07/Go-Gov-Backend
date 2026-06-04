import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { DataSource } from "typeorm";
import { Attempt } from "../attempts/entities/attempt.entity";
import {
  AttemptAnswer,
  QuestionStatus,
} from "../attempts/entities/attempt-answer.entity";
import { Test } from "../tests/entities/test.entity";
import { TestQuestion } from "../tests/entities/test-question.entity";
import { Question } from "../questions/entities/question.entity";
import { QuestionOption } from "../questions/entities/question.entity";
import { Result } from "./entities/result.entity";

@Injectable()
export class ResultsService {
  constructor(
    @InjectRepository(Attempt)
    private readonly attemptRepository: Repository<Attempt>,
    @InjectRepository(AttemptAnswer)
    private readonly answerRepository: Repository<AttemptAnswer>,
    @InjectRepository(Test)
    private readonly testRepository: Repository<Test>,
    @InjectRepository(Result)
    private readonly resultRepository: Repository<Result>,
    private readonly dataSource: DataSource,
  ) {}

  async calculateResult(attemptId: string): Promise<Result> {
    const attempt = await this.attemptRepository.findOne({
      where: { id: attemptId },
    });
    const test = await this.testRepository.findOne({
      where: { id: attempt.testId },
      relations: ["sections", "sections.testQuestions"],
    });

    const answers = await this.answerRepository.find({ where: { attemptId } });

    // Load all test questions with correct answers
    const testQuestions = test.sections.flatMap((s) => s.testQuestions ?? []);

    const questionIds = testQuestions.map((tq) => tq.questionId);
    const questions = await this.dataSource
      .getRepository(Question)
      .findByIds(questionIds);
    const options = await this.dataSource
      .getRepository(QuestionOption)
      .findBy(questionIds.map((qid) => ({ questionId: qid })));

    const questionMap = new Map(questions.map((q) => [q.id, q]));
    const optionMap = new Map(options.map((o) => [o.id, o]));
    const tqMap = new Map(testQuestions.map((tq) => [tq.questionId, tq]));

    // Grading
    let totalScore = 0;
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;
    const subjectMap: Record<
      string,
      { correct: number; wrong: number; total: number; marks: number }
    > = {};

    const answeredQuestionIds = new Set(
      answers
        .filter(
          (a) => a.selectedOptionId && a.status !== QuestionStatus.NOT_VISITED,
        )
        .map((a) => a.questionId),
    );

    for (const tq of testQuestions) {
      const question = questionMap.get(tq.questionId);
      if (!question) continue;

      const marks = tq.marks ?? Number(question.marks);
      const negMarks = tq.negativeMarks ?? Number(question.negativeMarks);
      const subjectId = question.subjectId || "general";

      if (!subjectMap[subjectId]) {
        subjectMap[subjectId] = { correct: 0, wrong: 0, total: 0, marks: 0 };
      }
      subjectMap[subjectId].total++;

      const answer = answers.find((a) => a.questionId === tq.questionId);

      if (!answer?.selectedOptionId) {
        unattempted++;
        continue;
      }

      const selectedOption = optionMap.get(answer.selectedOptionId);
      if (selectedOption?.isCorrect) {
        correct++;
        totalScore += marks;
        subjectMap[subjectId].correct++;
        subjectMap[subjectId].marks += marks;
      } else {
        wrong++;
        totalScore -= negMarks;
        subjectMap[subjectId].wrong++;
        subjectMap[subjectId].marks -= negMarks;
      }
    }

    const totalQuestions = testQuestions.length;
    const accuracy =
      totalQuestions > 0 ? (correct / Math.max(correct + wrong, 1)) * 100 : 0;
    const percentage =
      Number(test.totalMarks) > 0
        ? (totalScore / Number(test.totalMarks)) * 100
        : 0;
    const passed = percentage >= Number(test.passingPercentage);

    const subjectWise = Object.entries(subjectMap).map(([subjectId, data]) => ({
      subjectId,
      ...data,
      accuracy:
        data.total > 0
          ? (data.correct / Math.max(data.correct + data.wrong, 1)) * 100
          : 0,
    }));

    // Time analysis
    const timeAnalysis = {
      totalTimeSpent: attempt.timeSpent ?? 0,
      avgTimePerQuestion:
        totalQuestions > 0 ? (attempt.timeSpent ?? 0) / totalQuestions : 0,
      fastestAnswer: Math.min(
        ...answers.map((a) => a.timeSpent).filter(Boolean),
      ),
      slowestAnswer: Math.max(
        ...answers.map((a) => a.timeSpent).filter(Boolean),
      ),
    };

    const existingResult = await this.resultRepository.findOne({
      where: { attemptId },
    });
    const resultData = {
      attemptId,
      userId: attempt.userId,
      testId: attempt.testId,
      totalScore: Math.max(0, totalScore),
      totalMarks: Number(test.totalMarks),
      percentage: Math.max(0, percentage),
      passed,
      totalQuestions,
      correctAnswers: correct,
      wrongAnswers: wrong,
      unattemptedQuestions: unattempted,
      accuracy,
      subjectWise,
      timeAnalysis,
    };

    if (existingResult) {
      await this.resultRepository.save({ ...existingResult, ...resultData });
      return { ...existingResult, ...resultData } as any;
    }

    return this.resultRepository.save(resultData);
  }

  async getResult(attemptId: string, userId: string): Promise<Result> {
    const result = await this.resultRepository.findOne({
      where: { attemptId, userId },
    });
    return result;
  }
}
