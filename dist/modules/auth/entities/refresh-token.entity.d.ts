import { User } from "../../users/entities/user.entity";
export declare class RefreshToken {
    id: string;
    userId: string;
    user: User;
    tokenHash: string;
    isRevoked: boolean;
    ipAddress: string | null;
    deviceInfo: Record<string, any> | null;
    expiresAt: Date;
    createdAt: Date;
}
