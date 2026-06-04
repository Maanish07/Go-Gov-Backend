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
exports.TokenService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const refresh_token_entity_1 = require("./entities/refresh-token.entity");
let TokenService = class TokenService {
    constructor(refreshTokenRepository, jwtService, configService) {
        this.refreshTokenRepository = refreshTokenRepository;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async generateTokens(user, ipAddress, userAgent) {
        const payload = {
            sub: user.id,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
        };
        const accessToken = this.jwtService.sign(payload);
        const expiresIn = this.configService.get("JWT_EXPIRES_IN_SECONDS", 604800);
        const rawToken = crypto.randomBytes(64).toString("hex");
        const tokenHash = await bcrypt.hash(rawToken, 10);
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        await this.refreshTokenRepository.save({
            userId: user.id,
            tokenHash,
            ipAddress,
            deviceInfo: { userAgent },
            expiresAt,
        });
        return { accessToken, refreshToken: rawToken, expiresIn };
    }
    async findRefreshToken(rawToken) {
        const tokens = await this.refreshTokenRepository.find({
            where: { isRevoked: false, expiresAt: (0, typeorm_2.MoreThan)(new Date()) },
            order: { createdAt: "DESC" },
            take: 50,
        });
        for (const token of tokens) {
            const isMatch = await bcrypt.compare(rawToken, token.tokenHash);
            if (isMatch)
                return token;
        }
        return null;
    }
    async revokeRefreshToken(id) {
        await this.refreshTokenRepository.update(id, { isRevoked: true });
    }
    async revokeRefreshTokenByHash(rawToken) {
        const token = await this.findRefreshToken(rawToken);
        if (token) {
            await this.revokeRefreshToken(token.id);
        }
    }
    async revokeAllUserTokens(userId) {
        await this.refreshTokenRepository.update({ userId, isRevoked: false }, { isRevoked: true });
    }
};
exports.TokenService = TokenService;
exports.TokenService = TokenService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(refresh_token_entity_1.RefreshToken)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService,
        config_1.ConfigService])
], TokenService);
//# sourceMappingURL=token.service.js.map