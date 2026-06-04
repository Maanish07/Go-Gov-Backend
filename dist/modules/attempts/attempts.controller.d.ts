import { AttemptsService } from "./attempts.service";
import { SaveAnswerDto } from "./dto/save-answer.dto";
export declare class AttemptsController {
    private readonly attemptsService;
    constructor(attemptsService: AttemptsService);
    startAttempt(testId: string, userId: string, ip: string): Promise<{
        success: boolean;
        data: {
            attemptId: string;
            testId: string;
            testName: string;
            status: import("./entities/attempt.entity").AttemptStatus;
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
                status: import("./entities/attempt-answer.entity").QuestionStatus;
                flagged: boolean;
            }[];
        };
    }>;
    getAttemptState(attemptId: string, userId: string): Promise<{
        success: boolean;
        data: {
            attemptId: string;
            testId: string;
            testName: string;
            status: import("./entities/attempt.entity").AttemptStatus;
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
                status: import("./entities/attempt-answer.entity").QuestionStatus;
                flagged: boolean;
            }[];
        };
    }>;
    saveAnswer(attemptId: string, userId: string, dto: SaveAnswerDto): Promise<{
        success: boolean;
        data: {
            saved: boolean;
            timestamp: number;
        };
    }>;
    pauseAttempt(attemptId: string, userId: string): Promise<{
        success: boolean;
        data: {
            paused: boolean;
        };
    }>;
    resumeAttempt(attemptId: string, userId: string): Promise<{
        success: boolean;
        data: {
            resumed: boolean;
            timeRemaining: number;
        };
    }>;
    submitAttempt(attemptId: string, userId: string): Promise<{
        success: boolean;
        data: {
            submitted: boolean;
            attemptId: string;
        };
    }>;
}
