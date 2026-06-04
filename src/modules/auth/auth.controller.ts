import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
  Ip,
} from "@nestjs/common";
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { GoogleAuthGuard } from "./guards/google-auth.guard";
import {
  SendOtpDto,
  VerifyOtpDto,
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from "./dto/auth.dto";
import { Request } from "express";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("otp/send")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 600000 } }) // 5 per 10 min
  @ApiOperation({ summary: "Send OTP via SMS/WhatsApp/Email" })
  async sendOtp(@Body() dto: SendOtpDto, @Ip() ip: string) {
    const data = await this.authService.sendOtp(dto, ip);
    return { success: true, data, message: "OTP sent successfully" };
  }

  @Post("otp/verify")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 600000 } })
  @ApiOperation({ summary: "Verify OTP and login/register" })
  async verifyOtp(
    @Body() dto: VerifyOtpDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    const userAgent = req.headers["user-agent"] || "";
    const data = await this.authService.verifyOtpAndLogin(dto, ip, userAgent);
    return { success: true, data, message: "Login successful" };
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: "Login with email and password" })
  async login(@Body() dto: LoginDto, @Ip() ip: string, @Req() req: Request) {
    const userAgent = req.headers["user-agent"] || "";
    const data = await this.authService.loginWithPassword(dto, ip, userAgent);
    return { success: true, data, message: "Login successful" };
  }

  @Post("register")
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 5, ttl: 3600000 } })
  @ApiOperation({ summary: "Register new account" })
  async register(
    @Body() dto: RegisterDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    const userAgent = req.headers["user-agent"] || "";
    const data = await this.authService.register(dto, ip, userAgent);
    return { success: true, data, message: "Registration successful" };
  }

  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Refresh access token" })
  async refreshToken(@Body() dto: RefreshTokenDto, @Ip() ip: string) {
    const data = await this.authService.refreshToken(dto, ip);
    return { success: true, data };
  }

  @Post("logout")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Logout and revoke tokens" })
  async logout(@Req() req: Request) {
    const userId = (req as any).user.id;
    const refreshToken = (req as any).body?.refreshToken;
    await this.authService.logout(userId, refreshToken);
    return { success: true, message: "Logged out successfully" };
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT")
  @ApiOperation({ summary: "Get current authenticated user" })
  async getMe(@Req() req: Request) {
    const userId = (req as any).user.id;
    const data = await this.authService.getMe(userId);
    return { success: true, data };
  }

  @Get("google")
  @UseGuards(GoogleAuthGuard)
  @ApiOperation({ summary: "Initiate Google OAuth login" })
  async googleAuth() {
    // Handled by Passport Google strategy
  }

  @Get("google/callback")
  @UseGuards(GoogleAuthGuard)
  @ApiOperation({ summary: "Google OAuth callback" })
  async googleAuthCallback(@Req() req: Request, @Ip() ip: string) {
    const googleUser = (req as any).user;
    const userAgent = req.headers["user-agent"] || "";
    const data = await this.authService.googleLogin(googleUser, ip, userAgent);
    return { success: true, data, message: "Google login successful" };
  }
}
