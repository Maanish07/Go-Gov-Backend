import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from "typeorm";
import { Test, TestSection } from "./test.entity";
import { Question } from "../../questions/entities/question.entity";

@Entity("test_questions")
@Unique(["testId", "questionId"])
@Index(["testId"])
export class TestQuestion {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  testId: string;

  @ManyToOne(() => Test, { onDelete: "CASCADE" })
  @JoinColumn({ name: "testId" })
  test: Test;

  @Column("uuid")
  sectionId: string;

  @ManyToOne(() => TestSection, (s) => s.testQuestions, { onDelete: "CASCADE" })
  @JoinColumn({ name: "sectionId" })
  section: TestSection;

  @Column("uuid")
  questionId: string;

  @ManyToOne(() => Question, { eager: true })
  @JoinColumn({ name: "questionId" })
  question: Question;

  @Column({ type: "int", default: 0 })
  orderIndex: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  marks: number | null;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  negativeMarks: number | null;
}
