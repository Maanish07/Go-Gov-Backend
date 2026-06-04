import { ConfigService } from "@nestjs/config";
import { TypeOrmModuleOptions } from "@nestjs/typeorm";
import { join } from "path";

export const typeormConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: "postgres",
  url: configService.get<string>("DATABASE_URL"),
  host: configService.get<string>("DB_HOST", "localhost"),
  port: configService.get<number>("DB_PORT", 5432),
  database: configService.get<string>("DB_NAME", "govexam_db"),
  username: configService.get<string>("DB_USER"),
  password: configService.get<string>("DB_PASS"),
  ssl:
    configService.get<string>("DB_SSL") === "true"
      ? { rejectUnauthorized: false }
      : false,

  // Entities auto-discovery
  entities: [join(__dirname, "..", "modules", "**", "*.entity{.ts,.js}")],

  // Migrations
  migrations: [join(__dirname, "migrations", "*{.ts,.js}")],
  migrationsRun: false,
  migrationsTableName: "typeorm_migrations",

  synchronize: false, // NEVER true in production
  logging:
    configService.get<string>("NODE_ENV") === "development"
      ? ["error", "warn"]
      : ["error"],

  // Connection Pool
  extra: {
    max: 20, // Max pool size
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
    ssl:
      configService.get<string>("DB_SSL") === "true"
        ? { rejectUnauthorized: false }
        : undefined,
  },
});
