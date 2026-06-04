export declare class NotificationsService {
    private readonly logger;
    sendOtp(identifier: string, otp: string, channel: string, type: string): Promise<void>;
    sendEmail(to: string, subject: string, body: string): Promise<void>;
    sendSms(mobile: string, message: string): Promise<void>;
}
