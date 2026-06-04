import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, MoreThan } from "typeorm";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcryptjs";
import * as crypto from "crypto";
import { RefreshToken } from "./entities/refresh-token.entity";
import { User } from "../users/entities/user.entity";

@Injectable()
export class TokenService {
  constructor(
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async generateTokens(user: User, ipAddress: string, userAgent?: string) {
    const payload = {
      sub: user.id,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);
    const expiresIn = this.configService.get<number>(
      "JWT_EXPIRES_IN_SECONDS",
      604800,
    ); // 7d

    // Generate refresh token
    const rawToken = crypto.randomBytes(64).toString("hex");
    const tokenHash = await bcrypt.hash(rawToken, 10);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    await this.refreshTokenRepository.save({
      userId: user.id,
      tokenHash,
      ipAddress,
      deviceInfo: { userAgent },
      expiresAt,
    });

    return { accessToken, refreshToken: rawToken, expiresIn };
  }

  async findRefreshToken(rawToken: string) {
    const tokens = await this.refreshTokenRepository.find({
      where: { isRevoked: false, expiresAt: MoreThan(new Date()) },
      order: { createdAt: "DESC" },
      take: 50,
    });

    for (const token of tokens) {
      const isMatch = await bcrypt.compare(rawToken, token.tokenHash);
      if (isMatch) return token;
    }
    return null;
  }

  async revokeRefreshToken(id: string) {
    await this.refreshTokenRepository.update(id, { isRevoked: true });
  }

  async revokeRefreshTokenByHash(rawToken: string) {
    const token = await this.findRefreshToken(rawToken);
    if (token) {
      await this.revokeRefreshToken(token.id);
    }
  }

  async revokeAllUserTokens(userId: string) {
    await this.refreshTokenRepository.update(
      { userId, isRevoked: false },
      { isRevoked: true },
    );
  }
}
