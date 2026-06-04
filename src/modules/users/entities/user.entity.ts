import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToOne,
  OneToMany,
  Index,
} from "typeorm";
import { Exclude } from "class-transformer";

export enum UserRole {
  STUDENT = "student",
  ADMIN = "admin",
  SUPER_ADMIN = "super_admin",
}

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ unique: true, nullable: true })
  @Index()
  email: string | null;

  @Column({ unique: true, nullable: true })
  @Index()
  mobile: string | null;

  @Exclude()
  @Column({ name: "password_hash", nullable: true })
  passwordHash: string | null;

  @Column({
    type: "enum",
    enum: UserRole,
    default: UserRole.STUDENT,
  })
  role: UserRole;

  @Column({ name: "is_active", default: true })
  isActive: boolean;

  @Column({ name: "is_email_verified", default: false })
  isEmailVerified: boolean;

  @Column({ name: "is_mobile_verified", default: false })
  isMobileVerified: boolean;

  @Column({ name: "last_login_at", nullable: true, type: "timestamptz" })
  lastLoginAt: Date | null;

  @Column({ name: "login_count", default: 0 })
  loginCount: number;

  @Column({ name: "failed_login_attempts", default: 0 })
  failedLoginAttempts: number;

  @Column({ name: "locked_until", nullable: true, type: "timestamptz" })
  lockedUntil: Date | null;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @DeleteDateColumn({ name: "deleted_at", type: "timestamptz" })
  deletedAt: Date | null;

  // Relations
  @OneToOne("UserProfile", "user", { cascade: true })
  profile: any;

  @OneToMany("RefreshToken", "user")
  refreshTokens: any[];

  @OneToMany("UserAuthProvider", "user")
  authProviders: any[];

  get isLocked(): boolean {
    return this.lockedUntil ? new Date() < this.lockedUntil : false;
  }
}
