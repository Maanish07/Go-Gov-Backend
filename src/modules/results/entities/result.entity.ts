import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  Unique,
} from "typeorm";

@Entity("results")
@Unique(["attemptId"])
@Index(["testId", "totalScore"])
@Index(["userId", "testId"])
export class Result {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  @Index()
  attemptId: string;

  @Column("uuid")
  userId: string;

  @Column("uuid")
  testId: string;

  @Column({ type: "decimal", precision: 8, scale: 2, default: 0 })
  totalScore: number;

  @Column({ type: "decimal", precision: 8, scale: 2, default: 0 })
  totalMarks: number;

  @Column({ type: "decimal", precision: 5, scale: 2, default: 0 })
  percentage: number;

  @Column({ default: false })
  passed: boolean;

  @Column({ type: "int", default: 0 })
  totalQuestions: number;

  @Column({ type: "int", default: 0 })
  correctAnswers: number;

  @Column({ type: "int", default: 0 })
  wrongAnswers: number;

  @Column({ type: "int", default: 0 })
  unattemptedQuestions: number;

  @Column({ type: "decimal", precision: 5, scale: 2, default: 0 })
  accuracy: number;

  @Column({ type: "int", nullable: true })
  rank: number | null;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  percentile: number | null;

  @Column({ type: "jsonb", nullable: true })
  subjectWise: any[];

  @Column({ type: "jsonb", nullable: true })
  difficultyWise: any[];

  @Column({ type: "jsonb", nullable: true })
  timeAnalysis: any;

  @CreateDateColumn()
  createdAt: Date;
}
