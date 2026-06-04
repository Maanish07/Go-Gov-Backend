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
exports.ResultsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const typeorm_3 = require("typeorm");
const attempt_entity_1 = require("../attempts/entities/attempt.entity");
const attempt_answer_entity_1 = require("../attempts/entities/attempt-answer.entity");
const test_entity_1 = require("../tests/entities/test.entity");
const question_entity_1 = require("../questions/entities/question.entity");
const question_entity_2 = require("../questions/entities/question.entity");
const result_entity_1 = require("./entities/result.entity");
let ResultsService = class ResultsService {
    constructor(attemptRepository, answerRepository, testRepository, resultRepository, dataSource) {
        this.attemptRepository = attemptRepository;
        this.answerRepository = answerRepository;
        this.testRepository = testRepository;
        this.resultRepository = resultRepository;
        this.dataSource = dataSource;
    }
    async calculateResult(attemptId) {
        const attempt = await this.attemptRepository.findOne({
            where: { id: attemptId },
        });
        const test = await this.testRepository.findOne({
            where: { id: attempt.testId },
            relations: ["sections", "sections.testQuestions"],
        });
        const answers = await this.answerRepository.find({ where: { attemptId } });
        const testQuestions = test.sections.flatMap((s) => s.testQuestions ?? []);
        const questionIds = testQuestions.map((tq) => tq.questionId);
        const questions = await this.dataSource
            .getRepository(question_entity_1.Question)
            .findByIds(questionIds);
        const options = await this.dataSource
            .getRepository(question_entity_2.QuestionOption)
            .findBy(questionIds.map((qid) => ({ questionId: qid })));
        const questionMap = new Map(questions.map((q) => [q.id, q]));
        const optionMap = new Map(options.map((o) => [o.id, o]));
        const tqMap = new Map(testQuestions.map((tq) => [tq.questionId, tq]));
        let totalScore = 0;
        let correct = 0;
        let wrong = 0;
        let unattempted = 0;
        const subjectMap = {};
        const answeredQuestionIds = new Set(answers
            .filter((a) => a.selectedOptionId && a.status !== attempt_answer_entity_1.QuestionStatus.NOT_VISITED)
            .map((a) => a.questionId));
        for (const tq of testQuestions) {
            const question = questionMap.get(tq.questionId);
            if (!question)
                continue;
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
            }
            else {
                wrong++;
                totalScore -= negMarks;
                subjectMap[subjectId].wrong++;
                subjectMap[subjectId].marks -= negMarks;
            }
        }
        const totalQuestions = testQuestions.length;
        const accuracy = totalQuestions > 0 ? (correct / Math.max(correct + wrong, 1)) * 100 : 0;
        const percentage = Number(test.totalMarks) > 0
            ? (totalScore / Number(test.totalMarks)) * 100
            : 0;
        const passed = percentage >= Number(test.passingPercentage);
        const subjectWise = Object.entries(subjectMap).map(([subjectId, data]) => ({
            subjectId,
            ...data,
            accuracy: data.total > 0
                ? (data.correct / Math.max(data.correct + data.wrong, 1)) * 100
                : 0,
        }));
        const timeAnalysis = {
            totalTimeSpent: attempt.timeSpent ?? 0,
            avgTimePerQuestion: totalQuestions > 0 ? (attempt.timeSpent ?? 0) / totalQuestions : 0,
            fastestAnswer: Math.min(...answers.map((a) => a.timeSpent).filter(Boolean)),
            slowestAnswer: Math.max(...answers.map((a) => a.timeSpent).filter(Boolean)),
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
            return { ...existingResult, ...resultData };
        }
        return this.resultRepository.save(resultData);
    }
    async getResult(attemptId, userId) {
        const result = await this.resultRepository.findOne({
            where: { attemptId, userId },
        });
        return result;
    }
};
exports.ResultsService = ResultsService;
exports.ResultsService = ResultsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(attempt_entity_1.Attempt)),
    __param(1, (0, typeorm_1.InjectRepository)(attempt_answer_entity_1.AttemptAnswer)),
    __param(2, (0, typeorm_1.InjectRepository)(test_entity_1.Test)),
    __param(3, (0, typeorm_1.InjectRepository)(result_entity_1.Result)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_3.DataSource])
], ResultsService);
//# sourceMappingURL=results.service.js.map