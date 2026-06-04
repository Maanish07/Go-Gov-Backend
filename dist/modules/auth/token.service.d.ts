import { Repository } from "typeorm";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { RefreshToken } from "./entities/refresh-token.entity";
import { User } from "../users/entities/user.entity";
export declare class TokenService {
    private readonly refreshTokenRepository;
    private readonly jwtService;
    private readonly configService;
    constructor(refreshTokenRepository: Repository<RefreshToken>, jwtService: JwtService, configService: ConfigService);
    generateTokens(user: User, ipAddress: string, userAgent?: string): Promise<{
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
    }>;
    findRefreshToken(rawToken: string): Promise<RefreshToken>;
    revokeRefreshToken(id: string): Promise<void>;
    revokeRefreshTokenByHash(rawToken: string): Promise<void>;
    revokeAllUserTokens(userId: string): Promise<void>;
}
