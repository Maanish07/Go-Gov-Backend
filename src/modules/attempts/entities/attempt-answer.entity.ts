import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  Unique,
} from "typeorm";

export enum QuestionStatus {
  NOT_VISITED = "not_visited",
  VISITED = "visited",
  ANSWERED = "answered",
  MARKED = "marked",
  ANSWERED_MARKED = "answered_marked",
}

@Entity("attempt_answers")
@Unique(["attemptId", "questionId"])
@Index(["attemptId"])
export class AttemptAnswer {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  attemptId: string;

  @Column("uuid")
  questionId: string;

  @Column({ type: "uuid", nullable: true })
  selectedOptionId: string | null;

  @Column({
    type: "enum",
    enum: QuestionStatus,
    default: QuestionStatus.NOT_VISITED,
  })
  status: QuestionStatus;

  @Column({ default: false })
  flagged: boolean;

  @Column({ type: "int", default: 0 })
  timeSpent: number; // seconds on this question

  @Column({ type: "timestamp", nullable: true })
  answeredAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
