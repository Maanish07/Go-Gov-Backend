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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const config_1 = require("@nestjs/config");
const bcrypt = require("bcryptjs");
const user_entity_1 = require("../users/entities/user.entity");
const user_profile_entity_1 = require("../users/entities/user-profile.entity");
const otp_service_1 = require("./otp.service");
const token_service_1 = require("./token.service");
const notifications_service_1 = require("../notifications/notifications.service");
let AuthService = class AuthService {
    constructor(userRepository, profileRepository, otpService, tokenService, notificationsService, configService, dataSource) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.otpService = otpService;
        this.tokenService = tokenService;
        this.notificationsService = notificationsService;
        this.configService = configService;
        this.dataSource = dataSource;
    }
    async sendOtp(dto, ipAddress) {
        const { identifier, type, channel } = dto;
        const recentCount = await this.otpService.getRecentOtpCount(identifier);
        const maxOtps = this.configService.get("THROTTLE_OTP_LIMIT", 5);
        if (recentCount >= maxOtps) {
            throw new common_1.BadRequestException("Too many OTP requests. Please try after some time.");
        }
        const { otp, expiresAt } = await this.otpService.generate(identifier, type, channel);
        const maskedIdentifier = this.maskIdentifier(identifier, channel);
        await this.notificationsService.sendOtp(identifier, otp, channel, type);
        return {
            expiresIn: Math.floor((expiresAt.getTime() - Date.now()) / 1000),
            maskedIdentifier,
        };
    }
    async verifyOtpAndLogin(dto, ipAddress, userAgent) {
        const { identifier, otp, type } = dto;
        await this.otpService.verify(identifier, otp, type);
        const isEmail = identifier.includes("@");
        const isMobile = /^\d{10}$/.test(identifier);
        let user = await this.userRepository.findOne({
            where: isEmail ? { email: identifier } : { mobile: identifier },
            relations: ["profile"],
        });
        if (!user) {
            user = await this.registerUser({
                email: isEmail ? identifier : undefined,
                mobile: isMobile ? identifier : undefined,
                name: isEmail
                    ? identifier.split("@")[0]
                    : `User${Math.floor(Math.random() * 10000)}`,
            });
        }
        if (!user.isActive) {
            throw new common_1.ForbiddenException("Your account has been suspended. Contact support.");
        }
        if (isEmail && !user.isEmailVerified) {
            await this.userRepository.update(user.id, { isEmailVerified: true });
        }
        if (isMobile && !user.isMobileVerified) {
            await this.userRepository.update(user.id, { isMobileVerified: true });
        }
        return this.generateAuthResponse(user, ipAddress, userAgent);
    }
    async loginWithPassword(dto, ipAddress, userAgent) {
        const { email, password } = dto;
        const user = await this.userRepository.findOne({
            where: { email },
            relations: ["profile"],
            select: [
                "id",
                "email",
                "passwordHash",
                "role",
                "isActive",
                "isEmailVerified",
                "isMobileVerified",
                "failedLoginAttempts",
                "lockedUntil",
            ],
        });
        if (!user) {
            throw new common_1.UnauthorizedException("Invalid email or password.");
        }
        if (user.isLocked) {
            throw new common_1.ForbiddenException("Account locked due to too many failed attempts. Try again later.");
        }
        if (!user.passwordHash) {
            throw new common_1.BadRequestException("This account uses OTP login. Please use OTP to sign in.");
        }
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            await this.handleFailedLogin(user);
            throw new common_1.UnauthorizedException("Invalid email or password.");
        }
        if (user.failedLoginAttempts > 0) {
            await this.userRepository.update(user.id, {
                failedLoginAttempts: 0,
                lockedUntil: null,
            });
        }
        return this.generateAuthResponse(user, ipAddress, userAgent);
    }
    async googleLogin(googleUser, ipAddress, userAgent) {
        let user = await this.userRepository.findOne({
            where: { email: googleUser.email },
            relations: ["profile"],
        });
        if (!user) {
            user = await this.registerUser({
                email: googleUser.email,
                name: googleUser.name,
                avatarUrl: googleUser.picture,
                isEmailVerified: true,
            });
        }
        if (!user.isActive) {
            throw new common_1.ForbiddenException("Account suspended.");
        }
        return this.generateAuthResponse(user, ipAddress, userAgent);
    }
    async register(dto, ipAddress, userAgent) {
        const { email, mobile, password, name } = dto;
        if (email) {
            const exists = await this.userRepository.findOne({ where: { email } });
            if (exists)
                throw new common_1.ConflictException("Email already registered.");
        }
        if (mobile) {
            const exists = await this.userRepository.findOne({ where: { mobile } });
            if (exists)
                throw new common_1.ConflictException("Mobile number already registered.");
        }
        const user = await this.registerUser({ email, mobile, password, name });
        return this.generateAuthResponse(user, ipAddress, userAgent);
    }
    async refreshToken(dto, ipAddress) {
        const { refreshToken } = dto;
        const storedToken = await this.tokenService.findRefreshToken(refreshToken);
        if (!storedToken ||
            storedToken.isRevoked ||
            new Date() > storedToken.expiresAt) {
            throw new common_1.UnauthorizedException("Invalid or expired refresh token.");
        }
        const user = await this.userRepository.findOne({
            where: { id: storedToken.userId },
            relations: ["profile"],
        });
        if (!user || !user.isActive) {
            throw new common_1.UnauthorizedException("User not found or inactive.");
        }
        await this.tokenService.revokeRefreshToken(storedToken.id);
        const { accessToken, refreshToken: newRefreshToken, expiresIn, } = await this.tokenService.generateTokens(user, ipAddress);
        return { accessToken, refreshToken: newRefreshToken, expiresIn };
    }
    async logout(userId, refreshToken) {
        if (refreshToken) {
            await this.tokenService.revokeRefreshTokenByHash(refreshToken);
        }
        else {
            await this.tokenService.revokeAllUserTokens(userId);
        }
    }
    async getMe(userId) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ["profile"],
        });
        if (!user)
            throw new common_1.UnauthorizedException("User not found.");
        return this.formatUser(user);
    }
    async registerUser(data) {
        return this.dataSource.transaction(async (manager) => {
            const user = manager.create(user_entity_1.User, {
                email: data.email,
                mobile: data.mobile,
                passwordHash: data.password
                    ? await bcrypt.hash(data.password, 12)
                    : null,
                isEmailVerified: data.isEmailVerified ?? false,
                isMobileVerified: false,
                role: user_entity_1.UserRole.STUDENT,
            });
            const savedUser = await manager.save(user);
            const profile = manager.create(user_profile_entity_1.UserProfile, {
                userId: savedUser.id,
                fullName: data.name,
                avatarUrl: data.avatarUrl,
            });
            await manager.save(profile);
            savedUser.profile = profile;
            return savedUser;
        });
    }
    async generateAuthResponse(user, ipAddress, userAgent) {
        const { accessToken, refreshToken, expiresIn } = await this.tokenService.generateTokens(user, ipAddress, userAgent);
        await this.userRepository.update(user.id, {
            lastLoginAt: new Date(),
            loginCount: () => "login_count + 1",
        });
        return {
            user: this.formatUser(user),
            accessToken,
            refreshToken,
            expiresIn,
        };
    }
    async handleFailedLogin(user) {
        const attempts = user.failedLoginAttempts + 1;
        const maxAttempts = 5;
        let lockedUntil = null;
        if (attempts >= maxAttempts) {
            lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
        }
        await this.userRepository.update(user.id, {
            failedLoginAttempts: attempts,
            lockedUntil,
        });
    }
    formatUser(user) {
        return {
            id: user.id,
            email: user.email,
            mobile: user.mobile,
            name: user.profile?.fullName,
            role: user.role,
            avatar: user.profile?.avatarUrl,
            isEmailVerified: user.isEmailVerified,
            isMobileVerified: user.isMobileVerified,
            subscriptionPlan: "free",
        };
    }
    maskIdentifier(identifier, channel) {
        if (channel === "email" || identifier.includes("@")) {
            const [local, domain] = identifier.split("@");
            return `${local[0]}***${local[local.length - 1]}@${domain}`;
        }
        return `${identifier.slice(0, 2)}****${identifier.slice(-2)}`;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(user_profile_entity_1.UserProfile)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        otp_service_1.OtpService,
        token_service_1.TokenService,
        notifications_service_1.NotificationsService,
        config_1.ConfigService,
        typeorm_2.DataSource])
], AuthService);
//# sourceMappingURL=auth.service.js.map