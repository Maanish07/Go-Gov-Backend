import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from "typeorm";
import { User } from "./user.entity";

@Entity("user_profiles")
export class UserProfile {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "user_id" })
  userId: string;

  @Column({ name: "full_name" })
  fullName: string;

  @Column({ name: "avatar_url", nullable: true })
  avatarUrl: string | null;

  @Column({ name: "date_of_birth", type: "date", nullable: true })
  dateOfBirth: string | null;

  @Column({ nullable: true })
  gender: string | null;

  @Column({ nullable: true })
  state: string | null;

  @Column({ nullable: true })
  city: string | null;

  @Column({ nullable: true })
  pincode: string | null;

  @Column({ name: "education_level", nullable: true })
  educationLevel: string | null;

  @Column({ nullable: true })
  occupation: string | null;

  @Column({ name: "target_exams", type: "text", array: true, default: [] })
  targetExams: string[];

  @Column({ nullable: true, type: "text" })
  bio: string | null;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @OneToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user: User;
}
