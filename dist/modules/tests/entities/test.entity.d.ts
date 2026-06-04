export declare enum TestType {
    FULL_LENGTH = "full_length",
    SECTIONAL = "sectional",
    SUBJECT_WISE = "subject_wise",
    PREVIOUS_YEAR = "previous_year",
    MOCK = "mock",
    PRACTICE = "practice"
}
export declare enum TestStatus {
    DRAFT = "draft",
    PUBLISHED = "published",
    ARCHIVED = "archived"
}
export declare class Test {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    testType: TestType;
    status: TestStatus;
    categoryId: string | null;
    duration: number;
    totalQuestions: number;
    totalMarks: number;
    passingPercentage: number;
    isFree: boolean;
    showResult: boolean;
    showSolutions: boolean;
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    pauseAllowed: boolean;
    maxPauses: number;
    maxAttempts: number | null;
    availableFrom: Date | null;
    availableTo: Date | null;
    thumbnailUrl: string | null;
    attemptCount: number;
    sections: TestSection[];
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
export declare class TestSection {
    id: string;
    testId: string;
    test: Test;
    name: string;
    orderIndex: number;
    timeLimitMinutes: number | null;
    testQuestions: TestQuestion[];
}
export declare class TestQuestion {
    id: string;
    testId: string;
    sectionId: string;
    section: TestSection;
    questionId: string;
    question: any;
    orderIndex: number;
    marks: number | null;
    negativeMarks: number | null;
}
