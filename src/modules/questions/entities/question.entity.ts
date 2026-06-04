import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";

export enum QuestionType {
  MCQ = "mcq",
  MSQ = "msq",
  NUMERICAL = "numerical",
  FILL_IN_BLANK = "fill_in_blank",
}

export enum DifficultyLevel {
  EASY = "easy",
  MEDIUM = "medium",
  HARD = "hard",
}

@Entity("questions")
@Index(["categoryId", "subjectId", "difficulty"])
export class Question {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid", { nullable: true })
  categoryId: string | null;

  @Column("uuid", { nullable: true })
  subjectId: string | null;

  @Column({ type: "text" })
  questionText: string;

  @Column({ nullable: true })
  questionImage: string | null;

  @Column({ type: "enum", enum: QuestionType, default: QuestionType.MCQ })
  type: QuestionType;

  @Column({
    type: "enum",
    enum: DifficultyLevel,
    default: DifficultyLevel.MEDIUM,
  })
  difficulty: DifficultyLevel;

  @Column({ type: "decimal", precision: 5, scale: 2, default: 1.0 })
  marks: number;

  @Column({ type: "decimal", precision: 5, scale: 2, default: 0.25 })
  negativeMarks: number;

  @Column({ type: "text", nullable: true })
  explanation: string | null;

  @Column({ nullable: true })
  explanationImage: string | null;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  usageCount: number;

  @Column({ type: "simple-array", nullable: true })
  tags: string[];

  @OneToMany(() => QuestionOption, (opt) => opt.question, {
    cascade: true,
    eager: true,
  })
  options: QuestionOption[];

  @Column({ nullable: true })
  createdBy: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;
}

@Entity("question_options")
export class QuestionOption {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  questionId: string;

  @ManyToOne(() => Question, (q) => q.options, { onDelete: "CASCADE" })
  @JoinColumn({ name: "questionId" })
  question: Question;

  @Column({ length: 10 })
  label: string; // A, B, C, D

  @Column({ type: "text" })
  optionText: string;

  @Column({ nullable: true })
  optionImage: string | null;

  @Column({ default: false })
  isCorrect: boolean;
}
