import { Repository } from "typeorm";
import { ConfigService } from "@nestjs/config";
import { OtpEntity } from "./entities/otp.entity";
export declare class OtpService {
    private readonly otpRepository;
    private readonly configService;
    constructor(otpRepository: Repository<OtpEntity>, configService: ConfigService);
    generateOtp(identifier: string, type: string, ipAddress: string): Promise<string>;
    verifyOtp(identifier: string, type: string, otp: string): Promise<boolean>;
    private checkRateLimit;
    getRecentOtpCount(identifier: string): Promise<number>;
    generate(identifier: string, type: string, channel: string): Promise<{
        otp: string;
        expiresAt: Date;
    }>;
    verify(identifier: string, otp: string, type: string): Promise<boolean>;
}
