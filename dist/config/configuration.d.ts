declare const _default: () => {
    app: {
        port: number;
        nodeEnv: string;
        frontendUrl: string;
        corsOrigins: string[];
    };
    database: {
        host: string;
        port: number;
        username: string;
        password: string;
        database: string;
        ssl: boolean;
    };
    redis: {
        host: string;
        port: number;
        password: string;
    };
    jwt: {
        secret: string;
        expiresIn: string;
        refreshExpiresIn: string;
        expiresInSeconds: number;
    };
    google: {
        clientId: string;
        clientSecret: string;
        callbackUrl: string;
    };
    sms: {
        provider: string;
        msg91AuthKey: string;
        msg91SenderId: string;
        msg91TemplateId: string;
        twilioAccountSid: string;
        twilioAuthToken: string;
        twilioPhoneNumber: string;
    };
    email: {
        host: string;
        port: number;
        user: string;
        password: string;
        from: string;
        fromName: string;
    };
    whatsapp: {
        apiKey: string;
        apiUrl: string;
        templateId: string;
    };
    aws: {
        region: string;
        accessKeyId: string;
        secretAccessKey: string;
        s3Bucket: string;
        s3Endpoint: string;
    };
    razorpay: {
        keyId: string;
        keySecret: string;
        webhookSecret: string;
    };
    stripe: {
        secretKey: string;
        webhookSecret: string;
    };
    rateLimit: {
        ttl: number;
        limit: number;
    };
};
export default _default;
