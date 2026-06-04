import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
  ConflictException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcryptjs";
import { User, UserRole } from "../users/entities/user.entity";
import { UserProfile } from "../users/entities/user-profile.entity";
import { OtpService } from "./otp.service";
import { TokenService } from "./token.service";
import { NotificationsService } from "../notifications/notifications.service";
import {
  SendOtpDto,
  VerifyOtpDto,
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
} from "./dto/auth.dto";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserProfile)
    private readonly profileRepository: Repository<UserProfile>,
    private readonly otpService: OtpService,
    private readonly tokenService: TokenService,
    private readonly notificationsService: NotificationsService,
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
  ) {}

  // ---- OTP Send ----
  async sendOtp(dto: SendOtpDto, ipAddress: string) {
    const { identifier, type, channel } = dto;

    // Rate limiting check (3 OTPs per identifier per 10 min)
    const recentCount = await this.otpService.getRecentOtpCount(identifier);
    const maxOtps = this.configService.get<number>("THROTTLE_OTP_LIMIT", 5);
    if (recentCount >= maxOtps) {
      throw new BadRequestException(
        "Too many OTP requests. Please try after some time.",
      );
    }

    // Generate & send OTP
    const { otp, expiresAt } = await this.otpService.generate(
      identifier,
      type,
      channel,
    );
    const maskedIdentifier = this.maskIdentifier(identifier, channel);

    // Send via appropriate channel
    await this.notificationsService.sendOtp(identifier, otp, channel, type);

    return {
      expiresIn: Math.floor((expiresAt.getTime() - Date.now()) / 1000),
      maskedIdentifier,
    };
  }

  // ---- OTP Verify + Login ----
  async verifyOtpAndLogin(
    dto: VerifyOtpDto,
    ipAddress: string,
    userAgent: string,
  ) {
    const { identifier, otp, type } = dto;

    // Verify OTP
    await this.otpService.verify(identifier, otp, type);

    // Find or create user
    const isEmail = identifier.includes("@");
    const isMobile = /^\d{10}$/.test(identifier);

    let user = await this.userRepository.findOne({
      where: isEmail ? { email: identifier } : { mobile: identifier },
      relations: ["profile"],
    });

    if (!user) {
      // Auto-register
      user = await this.registerUser({
        email: isEmail ? identifier : undefined,
        mobile: isMobile ? identifier : undefined,
        name: isEmail
          ? identifier.split("@")[0]
          : `User${Math.floor(Math.random() * 10000)}`,
      });
    }

    if (!user.isActive) {
      throw new ForbiddenException(
        "Your account has been suspended. Contact support.",
      );
    }

    // Mark as verified
    if (isEmail && !user.isEmailVerified) {
      await this.userRepository.update(user.id, { isEmailVerified: true });
    }
    if (isMobile && !user.isMobileVerified) {
      await this.userRepository.update(user.id, { isMobileVerified: true });
    }

    return this.generateAuthResponse(user, ipAddress, userAgent);
  }

  // ---- Password Login ----
  async loginWithPassword(dto: LoginDto, ipAddress: string, userAgent: string) {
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
      throw new UnauthorizedException("Invalid email or password.");
    }

    if (user.isLocked) {
      throw new ForbiddenException(
        "Account locked due to too many failed attempts. Try again later.",
      );
    }

    if (!user.passwordHash) {
      throw new BadRequestException(
        "This account uses OTP login. Please use OTP to sign in.",
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      await this.handleFailedLogin(user);
      throw new UnauthorizedException("Invalid email or password.");
    }

    // Reset failed attempts on success
    if (user.failedLoginAttempts > 0) {
      await this.userRepository.update(user.id, {
        failedLoginAttempts: 0,
        lockedUntil: null,
      });
    }

    return this.generateAuthResponse(user, ipAddress, userAgent);
  }

  // ---- Google OAuth ----
  async googleLogin(
    googleUser: {
      email: string;
      name: string;
      googleId: string;
      picture?: string;
    },
    ipAddress: string,
    userAgent: string,
  ) {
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
      throw new ForbiddenException("Account suspended.");
    }

    return this.generateAuthResponse(user, ipAddress, userAgent);
  }

  // ---- Register ----
  async register(dto: RegisterDto, ipAddress: string, userAgent: string) {
    const { email, mobile, password, name } = dto;

    if (email) {
      const exists = await this.userRepository.findOne({ where: { email } });
      if (exists) throw new ConflictException("Email already registered.");
    }
    if (mobile) {
      const exists = await this.userRepository.findOne({ where: { mobile } });
      if (exists)
        throw new ConflictException("Mobile number already registered.");
    }

    const user = await this.registerUser({ email, mobile, password, name });
    return this.generateAuthResponse(user, ipAddress, userAgent);
  }

  // ---- Refresh Token ----
  async refreshToken(dto: RefreshTokenDto, ipAddress: string) {
    const { refreshToken } = dto;

    const storedToken = await this.tokenService.findRefreshToken(refreshToken);
    if (
      !storedToken ||
      storedToken.isRevoked ||
      new Date() > storedToken.expiresAt
    ) {
      throw new UnauthorizedException("Invalid or expired refresh token.");
    }

    const user = await this.userRepository.findOne({
      where: { id: storedToken.userId },
      relations: ["profile"],
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException("User not found or inactive.");
    }

    // Rotate refresh token
    await this.tokenService.revokeRefreshToken(storedToken.id);
    const {
      accessToken,
      refreshToken: newRefreshToken,
      expiresIn,
    } = await this.tokenService.generateTokens(user, ipAddress);

    return { accessToken, refreshToken: newRefreshToken, expiresIn };
  }

  // ---- Logout ----
  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      await this.tokenService.revokeRefreshTokenByHash(refreshToken);
    } else {
      // Revoke all tokens for this user
      await this.tokenService.revokeAllUserTokens(userId);
    }
  }

  // ---- Get Current User ----
  async getMe(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ["profile"],
    });
    if (!user) throw new UnauthorizedException("User not found.");
    return this.formatUser(user);
  }

  // ---- Private Helpers ----
  private async registerUser(data: {
    email?: string;
    mobile?: string;
    password?: string;
    name: string;
    avatarUrl?: string;
    isEmailVerified?: boolean;
  }) {
    return this.dataSource.transaction(async (manager) => {
      const user = manager.create(User, {
        email: data.email,
        mobile: data.mobile,
        passwordHash: data.password
          ? await bcrypt.hash(data.password, 12)
          : null,
        isEmailVerified: data.isEmailVerified ?? false,
        isMobileVerified: false,
        role: UserRole.STUDENT,
      });
      const savedUser = await manager.save(user);

      const profile = manager.create(UserProfile, {
        userId: savedUser.id,
        fullName: data.name,
        avatarUrl: data.avatarUrl,
      });
      await manager.save(profile);

      savedUser.profile = profile;
      return savedUser;
    });
  }

  private async generateAuthResponse(
    user: User,
    ipAddress: string,
    userAgent?: string,
  ) {
    const { accessToken, refreshToken, expiresIn } =
      await this.tokenService.generateTokens(user, ipAddress, userAgent);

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

  private async handleFailedLogin(user: User) {
    const attempts = user.failedLoginAttempts + 1;
    const maxAttempts = 5;
    let lockedUntil: Date | null = null;

    if (attempts >= maxAttempts) {
      lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 min lock
    }

    await this.userRepository.update(user.id, {
      failedLoginAttempts: attempts,
      lockedUntil,
    });
  }

  private formatUser(user: User) {
    return {
      id: user.id,
      email: user.email,
      mobile: user.mobile,
      name: user.profile?.fullName,
      role: user.role,
      avatar: user.profile?.avatarUrl,
      isEmailVerified: user.isEmailVerified,
      isMobileVerified: user.isMobileVerified,
      subscriptionPlan: "free", // Will be enriched by subscription module
    };
  }

  private maskIdentifier(identifier: string, channel: string): string {
    if (channel === "email" || identifier.includes("@")) {
      const [local, domain] = identifier.split("@");
      return `${local[0]}***${local[local.length - 1]}@${domain}`;
    }
    return `${identifier.slice(0, 2)}****${identifier.slice(-2)}`;
  }
}
