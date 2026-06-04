"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttemptsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const cache_manager_1 = require("@nestjs/cache-manager");
const common_2 = require("@nestjs/common");
const attempt_entity_1 = require("./entities/attempt.entity");
const attempt_answer_entity_1 = require("./entities/attempt-answer.entity");
const test_entity_1 = require("../tests/entities/test.entity");
const test_question_entity_1 = require("../tests/entities/test-question.entity");
const results_service_1 = require("../results/results.service");
const leaderboard_service_1 = require("../leaderboard/leaderboard.service");
const ATTEMPT_CACHE_PREFIX = "attempt:";
const TIMER_CACHE_PREFIX = "timer:";
const CACHE_TTL = 86400;
let AttemptsService = class AttemptsService {
    constructor(attemptRepository, answerRepository, testRepository, testQuestionRepository, cacheManager, resultsService, leaderboardService, dataSource) {
        this.attemptRepository = attemptRepository;
        this.answerRepository = answerRepository;
        this.testRepository = testRepository;
        this.testQuestionRepository = testQuestionRepository;
        this.cacheManager = cacheManager;
        this.resultsService = resultsService;
        this.leaderboardService = leaderboardService;
        this.dataSource = dataSource;
    }
    async startAttempt(testId, userId, ipAddress) {
        const test = await this.testRepository.findOne({
            where: { id: testId },
            relations: [
                "sections",
                "sections.testQuestions",
                "sections.testQuestions.question",
                "sections.testQuestions.question.options",
            ],
        });
        if (!test)
            throw new common_1.NotFoundException("Test not found.");
        if (test.status !== "published")
            throw new common_1.ForbiddenException("Test is not available.");
        const now = new Date();
        if (test.availableFrom && now < test.availableFrom) {
            throw new common_1.ForbiddenException("Test has not started yet.");
        }
        if (test.availableTo && now > test.availableTo) {
            throw new common_1.ForbiddenException("Test has expired.");
        }
        const existingAttempt = await this.attemptRepository.findOne({
            where: { userId, testId, status: attempt_entity_1.AttemptStatus.IN_PROGRESS },
        });
        if (existingAttempt) {
            return this.getAttemptState(existingAttempt.id, userId);
        }
        if (test.maxAttempts) {
            const attemptCount = await this.attemptRepository.count({
                where: { userId, testId },
            });
            if (attemptCount >= test.maxAttempts) {
                throw new common_1.ForbiddenException(`Maximum ${test.maxAttempts} attempt(s) allowed for this test.`);
            }
        }
        const pausedAttempt = await this.attemptRepository.findOne({
            where: { userId, testId, status: attempt_entity_1.AttemptStatus.PAUSED },
        });
        if (pausedAttempt) {
            return this.getAttemptState(pausedAttempt.id, userId);
        }
        return this.dataSource.transaction(async (manager) => {
            const timeRemaining = test.duration * 60;
            const attempt = manager.create(attempt_entity_1.Attempt, {
                userId,
                testId,
                status: attempt_entity_1.AttemptStatus.IN_PROGRESS,
                timeRemaining,
                ipAddress,
                startedAt: new Date(),
            });
            const savedAttempt = await manager.save(attempt);
            const questions = test.sections
                .flatMap((s) => s.testQuestions)
                .sort((a, b) => a.orderIndex - b.orderIndex);
            const answers = questions.map((tq) => manager.create(attempt_answer_entity_1.AttemptAnswer, {
                attemptId: savedAttempt.id,
                questionId: tq.questionId,
                status: attempt_answer_entity_1.QuestionStatus.NOT_VISITED,
            }));
            await manager.save(answers);
            await this.cacheManager.set(`${TIMER_CACHE_PREFIX}${savedAttempt.id}`, timeRemaining, CACHE_TTL);
            return this.formatAttemptState(savedAttempt, test, answers);
        });
    }
    async getAttemptState(attemptId, userId) {
        const cached = await this.cacheManager.get(`${ATTEMPT_CACHE_PREFIX}${attemptId}`);
        const attempt = await this.attemptRepository.findOne({
            where: { id: attemptId, userId },
        });
        if (!attempt)
            throw new common_1.NotFoundException("Attempt not found.");
        if (attempt.status === attempt_entity_1.AttemptStatus.SUBMITTED) {
            throw new common_1.ForbiddenException("This attempt has already been submitted.");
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
        const cachedTime = await this.cacheManager.get(`${TIMER_CACHE_PREFIX}${attemptId}`);
        const timeRemaining = cachedTime ?? attempt.timeRemaining;
        return this.formatAttemptState(attempt, test, answers, timeRemaining);
    }
    async saveAnswer(attemptId, userId, dto) {
        const attempt = await this.validateActiveAttempt(attemptId, userId);
        const { questionId, selectedOptionId, status, timeSpent } = dto;
        const testQuestion = await this.testQuestionRepository.findOne({
            where: { testId: attempt.testId, questionId },
        });
        if (!testQuestion)
            throw new common_1.BadRequestException("Question does not belong to this test.");
        await this.answerRepository.upsert({
            attemptId,
            questionId,
            selectedOptionId: selectedOptionId || null,
            status: status,
            timeSpent,
            answeredAt: selectedOptionId ? new Date() : null,
            flagged: status === attempt_answer_entity_1.QuestionStatus.MARKED ||
                status === attempt_answer_entity_1.QuestionStatus.ANSWERED_MARKED,
            updatedAt: new Date(),
        }, { conflictPaths: ["attemptId", "questionId"] });
        const currentTime = await this.cacheManager.get(`${TIMER_CACHE_PREFIX}${attemptId}`);
        if (currentTime) {
            await this.cacheManager.set(`${TIMER_CACHE_PREFIX}${attemptId}`, Math.max(0, currentTime - timeSpent), CACHE_TTL);
        }
        return { saved: true, timestamp: Date.now() };
    }
    async pauseAttempt(attemptId, userId) {
        const attempt = await this.validateActiveAttempt(attemptId, userId);
        const test = await this.testRepository.findOne({
            where: { id: attempt.testId },
        });
        if (!test?.pauseAllowed)
            throw new common_1.ForbiddenException("Pausing is not allowed for this test.");
        if (attempt.totalPauses >= test.maxPauses) {
            throw new common_1.ForbiddenException(`Maximum ${test.maxPauses} pause(s) allowed.`);
        }
        const timeRemaining = await this.cacheManager.get(`${TIMER_CACHE_PREFIX}${attemptId}`);
        await this.attemptRepository.update(attemptId, {
            status: attempt_entity_1.AttemptStatus.PAUSED,
            pausedAt: new Date(),
            timeRemaining: timeRemaining ?? attempt.timeRemaining,
            totalPauses: attempt.totalPauses + 1,
        });
        return { paused: true };
    }
    async resumeAttempt(attemptId, userId) {
        const attempt = await this.attemptRepository.findOne({
            where: { id: attemptId, userId, status: attempt_entity_1.AttemptStatus.PAUSED },
        });
        if (!attempt)
            throw new common_1.NotFoundException("Paused attempt not found.");
        await this.attemptRepository.update(attemptId, {
            status: attempt_entity_1.AttemptStatus.IN_PROGRESS,
            resumedAt: new Date(),
        });
        await this.cacheManager.set(`${TIMER_CACHE_PREFIX}${attemptId}`, attempt.timeRemaining, CACHE_TTL);
        return { resumed: true, timeRemaining: attempt.timeRemaining };
    }
    async submitAttempt(attemptId, userId) {
        const attempt = await this.attemptRepository.findOne({
            where: { id: attemptId, userId },
        });
        if (!attempt)
            throw new common_1.NotFoundException("Attempt not found.");
        if (attempt.status === attempt_entity_1.AttemptStatus.SUBMITTED) {
            throw new common_1.ConflictException("Attempt already submitted.");
        }
        const timeRemaining = await this.cacheManager.get(`${TIMER_CACHE_PREFIX}${attemptId}`);
        const test = await this.testRepository.findOne({
            where: { id: attempt.testId },
        });
        const timeSpent = test.duration * 60 - (timeRemaining ?? 0);
        await this.attemptRepository.update(attemptId, {
            status: attempt_entity_1.AttemptStatus.SUBMITTED,
            submittedAt: new Date(),
            timeSpent,
            timeRemaining: timeRemaining ?? 0,
        });
        await this.cacheManager.del(`${TIMER_CACHE_PREFIX}${attemptId}`);
        const result = await this.resultsService.calculateResult(attemptId);
        await this.leaderboardService.updateLeaderboard(attemptId, result);
        return { submitted: true, attemptId };
    }
    async validateActiveAttempt(attemptId, userId) {
        const attempt = await this.attemptRepository.findOne({
            where: { id: attemptId, userId },
        });
        if (!attempt)
            throw new common_1.NotFoundException("Attempt not found.");
        if (attempt.status !== attempt_entity_1.AttemptStatus.IN_PROGRESS) {
            throw new common_1.ForbiddenException("Attempt is not active.");
        }
        return attempt;
    }
    formatAttemptState(attempt, test, answers, timeRemaining) {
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
};
exports.AttemptsService = AttemptsService;
exports.AttemptsService = AttemptsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(attempt_entity_1.Attempt)),
    __param(1, (0, typeorm_1.InjectRepository)(attempt_answer_entity_1.AttemptAnswer)),
    __param(2, (0, typeorm_1.InjectRepository)(test_entity_1.Test)),
    __param(3, (0, typeorm_1.InjectRepository)(test_question_entity_1.TestQuestion)),
    __param(4, (0, common_2.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository, Object, results_service_1.ResultsService,
        leaderboard_service_1.LeaderboardService,
        typeorm_2.DataSource])
], AttemptsService);
//# sourceMappingURL=attempts.service.js.map