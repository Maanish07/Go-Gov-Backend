import { Repository, DataSource } from "typeorm";
import { ConfigService } from "@nestjs/config";
import { User, UserRole } from "../users/entities/user.entity";
import { UserProfile } from "../users/entities/user-profile.entity";
import { OtpService } from "./otp.service";
import { TokenService } from "./token.service";
import { NotificationsService } from "../notifications/notifications.service";
import { SendOtpDto, VerifyOtpDto, RegisterDto, LoginDto, RefreshTokenDto } from "./dto/auth.dto";
export declare class AuthService {
    private readonly userRepository;
    private readonly profileRepository;
    private readonly otpService;
    private readonly tokenService;
    private readonly notificationsService;
    private readonly configService;
    private readonly dataSource;
    constructor(userRepository: Repository<User>, profileRepository: Repository<UserProfile>, otpService: OtpService, tokenService: TokenService, notificationsService: NotificationsService, configService: ConfigService, dataSource: DataSource);
    sendOtp(dto: SendOtpDto, ipAddress: string): Promise<{
        expiresIn: number;
        maskedIdentifier: string;
    }>;
    verifyOtpAndLogin(dto: VerifyOtpDto, ipAddress: string, userAgent: string): Promise<{
        user: {
            id: string;
            email: string;
            mobile: string;
            name: any;
            role: UserRole;
            avatar: any;
            isEmailVerified: boolean;
            isMobileVerified: boolean;
            subscriptionPlan: string;
        };
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
    }>;
    loginWithPassword(dto: LoginDto, ipAddress: string, userAgent: string): Promise<{
        user: {
            id: string;
            email: string;
            mobile: string;
            name: any;
            role: UserRole;
            avatar: any;
            isEmailVerified: boolean;
            isMobileVerified: boolean;
            subscriptionPlan: string;
        };
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
    }>;
    googleLogin(googleUser: {
        email: string;
        name: string;
        googleId: string;
        picture?: string;
    }, ipAddress: string, userAgent: string): Promise<{
        user: {
            id: string;
            email: string;
            mobile: string;
            name: any;
            role: UserRole;
            avatar: any;
            isEmailVerified: boolean;
            isMobileVerified: boolean;
            subscriptionPlan: string;
        };
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
    }>;
    register(dto: RegisterDto, ipAddress: string, userAgent: string): Promise<{
        user: {
            id: string;
            email: string;
            mobile: string;
            name: any;
            role: UserRole;
            avatar: any;
            isEmailVerified: boolean;
            isMobileVerified: boolean;
            subscriptionPlan: string;
        };
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
    }>;
    refreshToken(dto: RefreshTokenDto, ipAddress: string): Promise<{
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
    }>;
    logout(userId: string, refreshToken?: string): Promise<void>;
    getMe(userId: string): Promise<{
        id: string;
        email: string;
        mobile: string;
        name: any;
        role: UserRole;
        avatar: any;
        isEmailVerified: boolean;
        isMobileVerified: boolean;
        subscriptionPlan: string;
    }>;
    private registerUser;
    private generateAuthResponse;
    private handleFailedLogin;
    private formatUser;
    private maskIdentifier;
}
