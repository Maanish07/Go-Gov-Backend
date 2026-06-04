export declare enum AttemptStatus {
    IN_PROGRESS = "in_progress",
    PAUSED = "paused",
    SUBMITTED = "submitted",
    TIMED_OUT = "timed_out",
    ABANDONED = "abandoned"
}
export declare class Attempt {
    id: string;
    userId: string;
    testId: string;
    status: AttemptStatus;
    timeRemaining: number;
    timeSpent: number | null;
    ipAddress: string | null;
    totalPauses: number;
    startedAt: Date | null;
    pausedAt: Date | null;
    resumedAt: Date | null;
    submittedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
