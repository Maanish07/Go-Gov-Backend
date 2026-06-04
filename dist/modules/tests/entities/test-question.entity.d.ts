import { Test, TestSection } from "./test.entity";
import { Question } from "../../questions/entities/question.entity";
export declare class TestQuestion {
    id: string;
    testId: string;
    test: Test;
    sectionId: string;
    section: TestSection;
    questionId: string;
    question: Question;
    orderIndex: number;
    marks: number | null;
    negativeMarks: number | null;
}
