import { Injectable, Logger } from "@nestjs/common";

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  async sendOtp(
    identifier: string,
    otp: string,
    channel: string,
    type: string,
  ): Promise<void> {
    // Log the OTP for local development (replace with SMS/email in production)
    this.logger.log(`[DEV] OTP for ${identifier} (${channel}/${type}): ${otp}`);
  }

  async sendEmail(to: string, subject: string, body: string): Promise<void> {
    this.logger.log(`[DEV] Email to ${to}: ${subject}`);
  }

  async sendSms(mobile: string, message: string): Promise<void> {
    this.logger.log(`[DEV] SMS to ${mobile}: ${message}`);
  }
}
