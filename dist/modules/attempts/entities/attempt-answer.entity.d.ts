export declare enum QuestionStatus {
    NOT_VISITED = "not_visited",
    VISITED = "visited",
    ANSWERED = "answered",
    MARKED = "marked",
    ANSWERED_MARKED = "answered_marked"
}
export declare class AttemptAnswer {
    id: string;
    attemptId: string;
    questionId: string;
    selectedOptionId: string | null;
    status: QuestionStatus;
    flagged: boolean;
    timeSpent: number;
    answeredAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
