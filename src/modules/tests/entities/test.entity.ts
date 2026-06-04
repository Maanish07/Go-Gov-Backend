import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  Index,
} from "typeorm";

export enum TestType {
  FULL_LENGTH = "full_length",
  SECTIONAL = "sectional",
  SUBJECT_WISE = "subject_wise",
  PREVIOUS_YEAR = "previous_year",
  MOCK = "mock",
  PRACTICE = "practice",
}

export enum TestStatus {
  DRAFT = "draft",
  PUBLISHED = "published",
  ARCHIVED = "archived",
}

@Entity("tests")
@Index(["categoryId", "status"])
export class Test {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  title: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ type: "enum", enum: TestType, default: TestType.MOCK })
  testType: TestType;

  @Column({ type: "enum", enum: TestStatus, default: TestStatus.DRAFT })
  status: TestStatus;

  @Column("uuid", { nullable: true })
  categoryId: string | null;

  @Column({ type: "int", default: 60 })
  duration: number; // minutes

  @Column({ type: "int", default: 0 })
  totalQuestions: number;

  @Column({ type: "decimal", precision: 8, scale: 2, default: 0 })
  totalMarks: number;

  @Column({ type: "decimal", precision: 5, scale: 2, default: 33.33 })
  passingPercentage: number;

  @Column({ default: false })
  isFree: boolean;

  @Column({ default: true })
  showResult: boolean;

  @Column({ default: true })
  showSolutions: boolean;

  @Column({ default: false })
  shuffleQuestions: boolean;

  @Column({ default: false })
  shuffleOptions: boolean;

  @Column({ default: false })
  pauseAllowed: boolean;

  @Column({ type: "int", default: 1 })
  maxPauses: number;

  @Column({ type: "int", nullable: true })
  maxAttempts: number | null;

  @Column({ type: "timestamp", nullable: true })
  availableFrom: Date | null;

  @Column({ type: "timestamp", nullable: true })
  availableTo: Date | null;

  @Column({ nullable: true })
  thumbnailUrl: string | null;

  @Column({ type: "int", default: 0 })
  attemptCount: number;

  @OneToMany(() => TestSection, (s) => s.test, { cascade: true })
  sections: TestSection[];

  @Column({ nullable: true })
  createdBy: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;
}

@Entity("test_sections")
export class TestSection {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  testId: string;

  test: Test;

  @Column()
  name: string;

  @Column({ type: "int", default: 0 })
  orderIndex: number;

  @Column({ type: "int", nullable: true })
  timeLimitMinutes: number | null;

  @OneToMany(() => TestQuestion, (tq) => tq.section, { cascade: true })
  testQuestions: TestQuestion[];
}

@Entity("test_questions")
@Index(["testId", "questionId"], { unique: true })
export class TestQuestion {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  testId: string;

  @Column("uuid")
  sectionId: string;

  section: TestSection;

  @Column("uuid")
  questionId: string;

  question: any;

  @Column({ type: "int", default: 0 })
  orderIndex: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  marks: number | null;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  negativeMarks: number | null;
}
