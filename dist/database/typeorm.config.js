"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.typeormConfig = void 0;
const path_1 = require("path");
const typeormConfig = (configService) => ({
    type: "postgres",
    url: configService.get("DATABASE_URL"),
    host: configService.get("DB_HOST", "localhost"),
    port: configService.get("DB_PORT", 5432),
    database: configService.get("DB_NAME", "govexam_db"),
    username: configService.get("DB_USER"),
    password: configService.get("DB_PASS"),
    ssl: configService.get("DB_SSL") === "true"
        ? { rejectUnauthorized: false }
        : false,
    entities: [(0, path_1.join)(__dirname, "..", "modules", "**", "*.entity{.ts,.js}")],
    migrations: [(0, path_1.join)(__dirname, "migrations", "*{.ts,.js}")],
    migrationsRun: false,
    migrationsTableName: "typeorm_migrations",
    synchronize: false,
    logging: configService.get("NODE_ENV") === "development"
        ? ["error", "warn"]
        : ["error"],
    extra: {
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
        ssl: configService.get("DB_SSL") === "true"
            ? { rejectUnauthorized: false }
            : undefined,
    },
});
exports.typeormConfig = typeormConfig;
//# sourceMappingURL=typeorm.config.js.map