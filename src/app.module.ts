import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ThrottlerModule } from "@nestjs/throttler";
import { CacheModule } from "@nestjs/cache-manager";
import { BullModule } from "@nestjs/bull";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { ScheduleModule } from "@nestjs/schedule";
import * as redisStore from "cache-manager-redis-store";

import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { CategoriesModule } from "./modules/categories/categories.module";
import { QuestionsModule } from "./modules/questions/questions.module";
import { TestsModule } from "./modules/tests/tests.module";
import { AttemptsModule } from "./modules/attempts/attempts.module";
import { ResultsModule } from "./modules/results/results.module";
import { LeaderboardModule } from "./modules/leaderboard/leaderboard.module";
import { SubscriptionsModule } from "./modules/subscriptions/subscriptions.module";
import { PaymentsModule } from "./modules/payments/payments.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { AdminModule } from "./modules/admin/admin.module";
import { DashboardModule } from "./modules/dashboard/dashboard.module";
import { HealthModule } from "./modules/health/health.module";
import { StorageModule } from "./modules/storage/storage.module";
import configuration from "./config/configuration";
import { typeormConfig } from "./database/typeorm.config";

@Module({
  imports: [
    // ---- Config ----
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      expandVariables: true,
    }),

    // ---- Database ----
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: typeormConfig,
      inject: [ConfigService],
    }),

    // ---- Redis Cache ----
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService): any => ({
        store: redisStore,
        host: configService.get("REDIS_HOST", "localhost"),
        port: configService.get("REDIS_PORT", 6379),
        password: configService.get("REDIS_PASSWORD"),
        ttl: configService.get("REDIS_TTL", 3600),
        max: 1000,
      }),
    }),

    // ---- Bull Queues ----
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: configService.get("REDIS_HOST", "localhost"),
          port: configService.get("REDIS_PORT", 6379),
          password: configService.get("REDIS_PASSWORD"),
        },
      }),
    }),

    // ---- Rate Limiting ----
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        throttlers: [
          {
            name: "default",
            ttl: configService.get("THROTTLE_TTL", 60) * 1000,
            limit: configService.get("THROTTLE_LIMIT", 100),
          },
        ],
        storage: undefined, // Uses memory storage by default
      }),
    }),

    // ---- Events & Scheduler ----
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),

    // ---- Feature Modules ----
    HealthModule,
    StorageModule,
    AuthModule,
    UsersModule,
    CategoriesModule,
    QuestionsModule,
    TestsModule,
    AttemptsModule,
    ResultsModule,
    LeaderboardModule,
    SubscriptionsModule,
    PaymentsModule,
    NotificationsModule,
    DashboardModule,
    AdminModule,
  ],
})
export class AppModule {}
