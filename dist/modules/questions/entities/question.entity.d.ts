export declare enum QuestionType {
    MCQ = "mcq",
    MSQ = "msq",
    NUMERICAL = "numerical",
    FILL_IN_BLANK = "fill_in_blank"
}
export declare enum DifficultyLevel {
    EASY = "easy",
    MEDIUM = "medium",
    HARD = "hard"
}
export declare class Question {
    id: string;
    categoryId: string | null;
    subjectId: string | null;
    questionText: string;
    questionImage: string | null;
    type: QuestionType;
    difficulty: DifficultyLevel;
    marks: number;
    negativeMarks: number;
    explanation: string | null;
    explanationImage: string | null;
    isActive: boolean;
    usageCount: number;
    tags: string[];
    options: QuestionOption[];
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
export declare class QuestionOption {
    id: string;
    questionId: string;
    question: Question;
    label: string;
    optionText: string;
    optionImage: string | null;
    isCorrect: boolean;
}
