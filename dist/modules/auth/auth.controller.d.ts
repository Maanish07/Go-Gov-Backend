import { AuthService } from "./auth.service";
import { SendOtpDto, VerifyOtpDto, RegisterDto, LoginDto, RefreshTokenDto } from "./dto/auth.dto";
import { Request } from "express";
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    sendOtp(dto: SendOtpDto, ip: string): Promise<{
        success: boolean;
        data: {
            expiresIn: number;
            maskedIdentifier: string;
        };
        message: string;
    }>;
    verifyOtp(dto: VerifyOtpDto, ip: string, req: Request): Promise<{
        success: boolean;
        data: {
            user: {
                id: string;
                email: string;
                mobile: string;
                name: any;
                role: import("../users/entities/user.entity").UserRole;
                avatar: any;
                isEmailVerified: boolean;
                isMobileVerified: boolean;
                subscriptionPlan: string;
            };
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
        };
        message: string;
    }>;
    login(dto: LoginDto, ip: string, req: Request): Promise<{
        success: boolean;
        data: {
            user: {
                id: string;
                email: string;
                mobile: string;
                name: any;
                role: import("../users/entities/user.entity").UserRole;
                avatar: any;
                isEmailVerified: boolean;
                isMobileVerified: boolean;
                subscriptionPlan: string;
            };
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
        };
        message: string;
    }>;
    register(dto: RegisterDto, ip: string, req: Request): Promise<{
        success: boolean;
        data: {
            user: {
                id: string;
                email: string;
                mobile: string;
                name: any;
                role: import("../users/entities/user.entity").UserRole;
                avatar: any;
                isEmailVerified: boolean;
                isMobileVerified: boolean;
                subscriptionPlan: string;
            };
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
        };
        message: string;
    }>;
    refreshToken(dto: RefreshTokenDto, ip: string): Promise<{
        success: boolean;
        data: {
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
        };
    }>;
    logout(req: Request): Promise<{
        success: boolean;
        message: string;
    }>;
    getMe(req: Request): Promise<{
        success: boolean;
        data: {
            id: string;
            email: string;
            mobile: string;
            name: any;
            role: import("../users/entities/user.entity").UserRole;
            avatar: any;
            isEmailVerified: boolean;
            isMobileVerified: boolean;
            subscriptionPlan: string;
        };
    }>;
    googleAuth(): Promise<void>;
    googleAuthCallback(req: Request, ip: string): Promise<{
        success: boolean;
        data: {
            user: {
                id: string;
                email: string;
                mobile: string;
                name: any;
                role: import("../users/entities/user.entity").UserRole;
                avatar: any;
                isEmailVerified: boolean;
                isMobileVerified: boolean;
                subscriptionPlan: string;
            };
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
        };
        message: string;
    }>;
}
