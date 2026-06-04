export declare enum UserRole {
    STUDENT = "student",
    ADMIN = "admin",
    SUPER_ADMIN = "super_admin"
}
export declare class User {
    id: string;
    email: string | null;
    mobile: string | null;
    passwordHash: string | null;
    role: UserRole;
    isActive: boolean;
    isEmailVerified: boolean;
    isMobileVerified: boolean;
    lastLoginAt: Date | null;
    loginCount: number;
    failedLoginAttempts: number;
    lockedUntil: Date | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    profile: any;
    refreshTokens: any[];
    authProviders: any[];
    get isLocked(): boolean;
}
