export declare class Result {
    id: string;
    attemptId: string;
    userId: string;
    testId: string;
    totalScore: number;
    totalMarks: number;
    percentage: number;
    passed: boolean;
    totalQuestions: number;
    correctAnswers: number;
    wrongAnswers: number;
    unattemptedQuestions: number;
    accuracy: number;
    rank: number | null;
    percentile: number | null;
    subjectWise: any[];
    difficultyWise: any[];
    timeAnalysis: any;
    createdAt: Date;
}
