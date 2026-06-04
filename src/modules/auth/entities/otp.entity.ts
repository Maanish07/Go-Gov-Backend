import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { User } from "../../users/entities/user.entity";

@Entity("otps")
@Index(["identifier", "type", "createdAt"])
export class OtpEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 255 })
  identifier: string; // mobile/email

  @Column({ length: 50 })
  type: string; // login, register, reset_password

  @Column({ length: 255 })
  otpHash: string;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ default: 0 })
  attempts: number;

  @Column({ type: "varchar", length: 45, nullable: true })
  ipAddress: string | null;

  @Column({ type: "timestamp" })
  expiresAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
