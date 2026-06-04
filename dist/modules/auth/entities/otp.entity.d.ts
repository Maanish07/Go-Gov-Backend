export declare class OtpEntity {
    id: string;
    identifier: string;
    type: string;
    otpHash: string;
    isVerified: boolean;
    attempts: number;
    ipAddress: string | null;
    expiresAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
