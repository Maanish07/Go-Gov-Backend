export declare enum OtpType {
    LOGIN = "login",
    REGISTER = "register",
    RESET_PASSWORD = "reset_password",
    VERIFY_EMAIL = "verify_email",
    VERIFY_MOBILE = "verify_mobile"
}
export declare class SendOtpDto {
    identifier: string;
    type: OtpType;
    channel: "sms" | "whatsapp" | "email";
}
export declare class VerifyOtpDto {
    identifier: string;
    otp: string;
    type: OtpType;
}
export declare class RegisterDto {
    name: string;
    email?: string;
    mobile?: string;
    password?: string;
}
export declare class LoginDto {
    email: string;
    password: string;
}
export declare class RefreshTokenDto {
    refreshToken: string;
}
export declare class ForgotPasswordDto {
    email: string;
}
export declare class ResetPasswordDto {
    token: string;
    password: string;
}
