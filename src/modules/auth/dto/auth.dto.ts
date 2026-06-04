import {
  IsEmail,
  IsString,
  IsEnum,
  IsOptional,
  MinLength,
  MaxLength,
  Matches,
  IsNotEmpty,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";

export enum OtpType {
  LOGIN = "login",
  REGISTER = "register",
  RESET_PASSWORD = "reset_password",
  VERIFY_EMAIL = "verify_email",
  VERIFY_MOBILE = "verify_mobile",
}

export class SendOtpDto {
  @ApiProperty({
    example: "9876543210",
    description: "Mobile number or email address",
  })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value.trim().toLowerCase())
  identifier: string;

  @ApiProperty({ enum: OtpType })
  @IsEnum(OtpType)
  type: OtpType;

  @ApiProperty({ example: "sms", enum: ["sms", "whatsapp", "email"] })
  @IsEnum(["sms", "whatsapp", "email"])
  channel: "sms" | "whatsapp" | "email";
}

export class VerifyOtpDto {
  @ApiProperty({ example: "9876543210" })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value.trim().toLowerCase())
  identifier: string;

  @ApiProperty({ example: "123456" })
  @IsString()
  @Matches(/^\d{6}$/, { message: "OTP must be a 6-digit number" })
  otp: string;

  @ApiProperty({ enum: OtpType })
  @IsEnum(OtpType)
  type: OtpType;
}

export class RegisterDto {
  @ApiProperty({ example: "Rajesh Kumar" })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  @Transform(({ value }) => value.trim())
  name: string;

  @ApiPropertyOptional({ example: "rajesh@example.com" })
  @IsOptional()
  @IsEmail({}, { message: "Invalid email address" })
  @Transform(({ value }) => value?.trim().toLowerCase())
  email?: string;

  @ApiPropertyOptional({ example: "9876543210" })
  @IsOptional()
  @Matches(/^[6-9]\d{9}$/, {
    message: "Enter valid 10-digit Indian mobile number",
  })
  mobile?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(8, { message: "Password must be at least 8 characters" })
  password?: string;
}

export class LoginDto {
  @ApiProperty({ example: "rajesh@example.com" })
  @IsEmail({}, { message: "Invalid email address" })
  @Transform(({ value }) => value.trim().toLowerCase())
  email: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: "rajesh@example.com" })
  @IsEmail()
  @Transform(({ value }) => value.trim().toLowerCase())
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  password: string;
}
