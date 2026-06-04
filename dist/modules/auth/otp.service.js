"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OtpService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const config_1 = require("@nestjs/config");
const bcrypt = require("bcryptjs");
const otp_entity_1 = require("./entities/otp.entity");
const OTP_EXPIRY_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;
const MAX_OTP_REQUESTS_PER_HOUR = 5;
let OtpService = class OtpService {
    constructor(otpRepository, configService) {
        this.otpRepository = otpRepository;
        this.configService = configService;
    }
    async generateOtp(identifier, type, ipAddress) {
        await this.checkRateLimit(identifier, type, ipAddress);
        await this.otpRepository.update({ identifier, type, isVerified: false }, { isVerified: true });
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
    async verifyOtp(identifier, type, otp) {
        const record = await this.otpRepository.findOne({
            where: {
                identifier,
                type,
                isVerified: false,
                expiresAt: (0, typeorm_2.MoreThan)(new Date()),
            },
            order: { createdAt: "DESC" },
        });
        if (!record)
            throw new common_1.BadRequestException("OTP has expired or is invalid.");
        if (record.attempts >= MAX_OTP_ATTEMPTS) {
            throw new common_1.BadRequestException("Too many incorrect attempts. Please request a new OTP.");
        }
        const isValid = await bcrypt.compare(otp, record.otpHash);
        if (!isValid) {
            await this.otpRepository.update(record.id, {
                attempts: record.attempts + 1,
            });
            throw new common_1.BadRequestException("Invalid OTP.");
        }
        await this.otpRepository.update(record.id, { isVerified: true });
        return true;
    }
    async checkRateLimit(identifier, type, ipAddress) {
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        const count = await this.otpRepository.count({
            where: { identifier, type, createdAt: (0, typeorm_2.MoreThan)(oneHourAgo) },
        });
        if (count >= MAX_OTP_REQUESTS_PER_HOUR) {
            throw new common_1.HttpException("Too many OTP requests. Please wait an hour before requesting again.", common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
    }
    async getRecentOtpCount(identifier) {
        const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000);
        return this.otpRepository.count({
            where: { identifier, createdAt: (0, typeorm_2.MoreThan)(tenMinAgo) },
        });
    }
    async generate(identifier, type, channel) {
        const otp = await this.generateOtp(identifier, type, identifier);
        const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
        return { otp, expiresAt };
    }
    async verify(identifier, otp, type) {
        return this.verifyOtp(identifier, type, otp);
    }
};
exports.OtpService = OtpService;
exports.OtpService = OtpService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(otp_entity_1.OtpEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        config_1.ConfigService])
], OtpService);
//# sourceMappingURL=otp.service.js.map