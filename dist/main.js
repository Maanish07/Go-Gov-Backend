"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const helmet_1 = require("helmet");
const compression_1 = require("compression");
const app_module_1 = require("./app.module");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const transform_interceptor_1 = require("./common/interceptors/transform.interceptor");
const logging_interceptor_1 = require("./common/interceptors/logging.interceptor");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        logger: ["log", "error", "warn", "debug"],
    });
    const configService = app.get(config_1.ConfigService);
    const nodeEnv = configService.get("NODE_ENV", "development");
    const port = configService.get("PORT", 3001);
    app.use((0, helmet_1.default)({
        crossOriginResourcePolicy: { policy: "cross-origin" },
    }));
    app.use((0, compression_1.default)());
    const corsOrigins = configService
        .get("CORS_ORIGINS", "http://localhost:3000")
        .split(",")
        .map((o) => o.trim());
    app.enableCors({
        origin: corsOrigins,
        methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],
        credentials: true,
        maxAge: 86400,
    });
    app.setGlobalPrefix("api");
    app.enableVersioning({ type: common_1.VersioningType.URI, defaultVersion: "1" });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
    }));
    app.useGlobalFilters(new http_exception_filter_1.HttpExceptionFilter());
    app.useGlobalInterceptors(new logging_interceptor_1.LoggingInterceptor(), new transform_interceptor_1.TransformInterceptor());
    if (nodeEnv !== "production") {
        const swaggerConfig = new swagger_1.DocumentBuilder()
            .setTitle("GovExam API")
            .setDescription("Government Exam Mock Test Platform REST API")
            .setVersion("1.0")
            .addBearerAuth({ type: "http", scheme: "bearer", bearerFormat: "JWT" }, "JWT")
            .addTag("auth", "Authentication endpoints")
            .addTag("users", "User management")
            .addTag("tests", "Mock test management")
            .addTag("attempts", "Test attempt management")
            .addTag("questions", "Question bank")
            .addTag("categories", "Exam categories")
            .addTag("leaderboard", "Rankings & leaderboards")
            .addTag("subscriptions", "Subscription plans")
            .addTag("payments", "Payment processing")
            .addTag("admin", "Admin panel APIs")
            .build();
        const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
        swagger_1.SwaggerModule.setup("api/docs", app, document, {
            swaggerOptions: {
                persistAuthorization: true,
                docExpansion: "none",
            },
        });
        console.log(`📚 Swagger docs: http://localhost:${port}/api/docs`);
    }
    await app.listen(port);
    console.log(`🚀 Server running on: http://localhost:${port}/api`);
    console.log(`🌍 Environment: ${nodeEnv}`);
}
bootstrap();
//# sourceMappingURL=main.js.map