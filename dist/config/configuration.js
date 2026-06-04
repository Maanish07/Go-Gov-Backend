"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = () => ({
    app: {
        port: parseInt(process.env.PORT, 10) || 3001,
        nodeEnv: process.env.NODE_ENV || "development",
        frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
        corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:3000").split(","),
    },
    database: {
        host: process.env.DATABASE_HOST || "localhost",
        port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
        username: process.env.DATABASE_USER || "govexam",
        password: process.env.DATABASE_PASSWORD,
        database: process.env.DATABASE_NAME || "govexam_db",
        ssl: process.env.DATABASE_SSL === "true",
    },
    redis: {
        host: process.env.REDIS_HOST || "localhost",
        port: parseInt(process.env.REDIS_PORT, 10) || 6379,
        password: process.env.REDIS_PASSWORD,
    },
    jwt: {
        secret: process.env.JWT_SECRET,
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
        expiresInSeconds: parseInt(process.env.JWT_EXPIRES_IN_SECONDS, 10) || 604800,
    },
    google: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackUrl: process.env.GOOGLE_CALLBACK_URL,
    },
    sms: {
        provider: process.env.SMS_PROVIDER || "msg91",
        msg91AuthKey: process.env.MSG91_AUTH_KEY,
        msg91SenderId: process.env.MSG91_SENDER_ID,
        msg91TemplateId: process.env.MSG91_TEMPLATE_ID,
        twilioAccountSid: process.env.TWILIO_ACCOUNT_SID,
        twilioAuthToken: process.env.TWILIO_AUTH_TOKEN,
        twilioPhoneNumber: process.env.TWILIO_PHONE_NUMBER,
    },
    email: {
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: parseInt(process.env.SMTP_PORT, 10) || 587,
        user: process.env.SMTP_USER,
        password: process.env.SMTP_PASSWORD,
        from: process.env.EMAIL_FROM || "noreply@govexam.in",
        fromName: process.env.EMAIL_FROM_NAME || "GovExam",
    },
    whatsapp: {
        apiKey: process.env.WHATSAPP_API_KEY,
        apiUrl: process.env.WHATSAPP_API_URL,
        templateId: process.env.WHATSAPP_TEMPLATE_ID,
    },
    aws: {
        region: process.env.AWS_REGION || "ap-south-1",
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        s3Bucket: process.env.AWS_S3_BUCKET,
        s3Endpoint: process.env.S3_ENDPOINT,
    },
    razorpay: {
        keyId: process.env.RAZORPAY_KEY_ID,
        keySecret: process.env.RAZORPAY_KEY_SECRET,
        webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET,
    },
    stripe: {
        secretKey: process.env.STRIPE_SECRET_KEY,
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    },
    rateLimit: {
        ttl: parseInt(process.env.RATE_LIMIT_TTL, 10) || 60,
        limit: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
    },
});
//# sourceMappingURL=configuration.js.map