import { Repository, DataSource } from "typeorm";
import { Cache } from "cache-manager";
import { Attempt, AttemptStatus } from "./entities/attempt.entity";
import { AttemptAnswer, QuestionStatus } from "./entities/attempt-answer.entity";
import { Test } from "../tests/entities/test.entity";
import { TestQuestion } from "../tests/entities/test-question.entity";
import { ResultsService } from "../results/results.service";
import { LeaderboardService } from "../leaderboard/leaderboard.service";
import { SaveAnswerDto } from "./dto/save-answer.dto";
export declare class AttemptsService {
    private readonly attemptRepository;
    private readonly answerRepository;
    private readonly testRepository;
    private readonly testQuestionRepository;
    private readonly cacheManager;
    private readonly resultsService;
    private readonly leaderboardService;
    private readonly dataSource;
    constructor(attemptRepository: Repository<Attempt>, answerRepository: Repository<AttemptAnswer>, testRepository: Repository<Test>, testQuestionRepository: Repository<TestQuestion>, cacheManager: Cache, resultsService: ResultsService, leaderboardService: LeaderboardService, dataSource: DataSource);
    startAttempt(testId: string, userId: string, ipAddress: string): Promise<{
        attemptId: string;
        testId: string;
        testName: string;
        status: AttemptStatus;
        timeRemaining: number;
        pauseAllowed: boolean;
        maxPauses: number;
        totalPauses: number;
        questions: {
            questionId: string;
            orderIndex: number;
            marks: any;
            negativeMarks: any;
            question: {
                questionText: any;
                questionImage: any;
                options: any;
                difficulty: any;
            };
        }[];
        answers: {
            questionId: string;
            selectedOptionId: string;
            status: QuestionStatus;
            flagged: boolean;
        }[];
    }>;
    getAttemptState(attemptId: string, userId: string): Promise<{
        attemptId: string;
        testId: string;
        testName: string;
        status: AttemptStatus;
        timeRemaining: number;
        pauseAllowed: boolean;
        maxPauses: number;
        totalPauses: number;
        questions: {
            questionId: string;
            orderIndex: number;
            marks: any;
            negativeMarks: any;
            question: {
                questionText: any;
                questionImage: any;
                options: any;
                difficulty: any;
            };
        }[];
        answers: {
            questionId: string;
            selectedOptionId: string;
            status: QuestionStatus;
            flagged: boolean;
        }[];
    }>;
    saveAnswer(attemptId: string, userId: string, dto: SaveAnswerDto): Promise<{
        saved: boolean;
        timestamp: number;
    }>;
    pauseAttempt(attemptId: string, userId: string): Promise<{
        paused: boolean;
    }>;
    resumeAttempt(attemptId: string, userId: string): Promise<{
        resumed: boolean;
        timeRemaining: number;
    }>;
    submitAttempt(attemptId: string, userId: string): Promise<{
        submitted: boolean;
        attemptId: string;
    }>;
    private validateActiveAttempt;
    private formatAttemptState;
}
