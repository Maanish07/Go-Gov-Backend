import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

export enum AttemptStatus {
  IN_PROGRESS = "in_progress",
  PAUSED = "paused",
  SUBMITTED = "submitted",
  TIMED_OUT = "timed_out",
  ABANDONED = "abandoned",
}

@Entity("attempts")
@Index(["userId", "testId"])
@Index(["userId", "status"])
export class Attempt {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  userId: string;

  @Column("uuid")
  testId: string;

  @Column({
    type: "enum",
    enum: AttemptStatus,
    default: AttemptStatus.IN_PROGRESS,
  })
  status: AttemptStatus;

  @Column({ type: "int", default: 0 })
  timeRemaining: number; // seconds

  @Column({ type: "int", nullable: true })
  timeSpent: number | null; // seconds

  @Column({ type: "varchar", length: 45, nullable: true })
  ipAddress: string | null;

  @Column({ default: 0 })
  totalPauses: number;

  @Column({ type: "timestamp", nullable: true })
  startedAt: Date | null;

  @Column({ type: "timestamp", nullable: true })
  pausedAt: Date | null;

  @Column({ type: "timestamp", nullable: true })
  resumedAt: Date | null;

  @Column({ type: "timestamp", nullable: true })
  submittedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
