import {
  Injectable,
  BadRequestException,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, MoreThan } from "typeorm";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcryptjs";
import { OtpEntity } from "./entities/otp.entity";

const OTP_EXPIRY_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;
const MAX_OTP_REQUESTS_PER_HOUR = 5;

@Injectable()
export class OtpService {
  constructor(
    @InjectRepository(OtpEntity)
    private readonly otpRepository: Repository<OtpEntity>,
    private readonly configService: ConfigService,
  ) {}

  async generateOtp(
    identifier: string,
    type: string,
    ipAddress: string,
  ): Promise<string> {
    await this.checkRateLimit(identifier, type, ipAddress);

    // Invalidate previous OTPs
    await this.otpRepository.update(
      { identifier, type, isVerified: false },
      { isVerified: true }, // mark old as used
    );

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await this.otpRepository.save({
      identifier,
      type,
      otpHash,
      ipAddress,
      expiresAt,
    });

    return otp;
  }

  async verifyOtp(
    identifier: string,
    type: string,
    otp: string,
  ): Promise<boolean> {
    const record = await this.otpRepository.findOne({
      where: {
        identifier,
        type,
        isVerified: false,
        expiresAt: MoreThan(new Date()),
      },
      order: { createdAt: "DESC" },
    });

    if (!record)
      throw new BadRequestException("OTP has expired or is invalid.");

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      throw new BadRequestException(
        "Too many incorrect attempts. Please request a new OTP.",
      );
    }

    const isValid = await bcrypt.compare(otp, record.otpHash);
    if (!isValid) {
      await this.otpRepository.update(record.id, {
        attempts: record.attempts + 1,
      });
      throw new BadRequestException("Invalid OTP.");
    }

    await this.otpRepository.update(record.id, { isVerified: true });
    return true;
  }

  private async checkRateLimit(
    identifier: string,
    type: string,
    ipAddress: string,
  ) {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const count = await this.otpRepository.count({
      where: { identifier, type, createdAt: MoreThan(oneHourAgo) },
    });

    if (count >= MAX_OTP_REQUESTS_PER_HOUR) {
      throw new HttpException(
        "Too many OTP requests. Please wait an hour before requesting again.",
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  // Alias methods used by auth.service
  async getRecentOtpCount(identifier: string): Promise<number> {
    const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000);
    return this.otpRepository.count({
      where: { identifier, createdAt: MoreThan(tenMinAgo) },
    });
  }

  async generate(
    identifier: string,
    type: string,
    channel: string,
  ): Promise<{ otp: string; expiresAt: Date }> {
    const otp = await this.generateOtp(identifier, type, identifier);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    return { otp, expiresAt };
  }

  async verify(
    identifier: string,
    otp: string,
    type: string,
  ): Promise<boolean> {
    return this.verifyOtp(identifier, type, otp);
  }
}
