"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var LeaderboardService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeaderboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const cache_manager_1 = require("@nestjs/cache-manager");
const common_2 = require("@nestjs/common");
const result_entity_1 = require("../results/entities/result.entity");
const LEADERBOARD_KEY_PREFIX = "leaderboard:";
let LeaderboardService = LeaderboardService_1 = class LeaderboardService {
    constructor(resultRepository, cacheManager) {
        this.resultRepository = resultRepository;
        this.cacheManager = cacheManager;
        this.logger = new common_1.Logger(LeaderboardService_1.name);
    }
    async updateLeaderboard(attemptId, result) {
        try {
            await this.recalculateRanks(result.testId);
        }
        catch (err) {
            this.logger.error(`Failed to update leaderboard for attempt ${attemptId}`, err);
        }
    }
    async getLeaderboard(testId, page = 1, limit = 50) {
        const cacheKey = `${LEADERBOARD_KEY_PREFIX}${testId}:page:${page}`;
        const cached = await this.cacheManager.get(cacheKey);
        if (cached)
            return cached;
        const [results, total] = await this.resultRepository.findAndCount({
            where: { testId },
            order: { totalScore: "DESC", createdAt: "ASC" },
            skip: (page - 1) * limit,
            take: limit,
        });
        const data = {
            items: results.map((r, idx) => ({
                rank: (page - 1) * limit + idx + 1,
                userId: r.userId,
                score: r.totalScore,
                percentage: r.percentage,
                accuracy: r.accuracy,
                attemptId: r.attemptId,
            })),
            total,
            page,
            limit,
        };
        await this.cacheManager.set(cacheKey, data, 300);
        return data;
    }
    async getUserRank(testId, userId) {
        const userResult = await this.resultRepository.findOne({
            where: { testId, userId },
            order: { totalScore: "DESC" },
        });
        if (!userResult)
            return null;
        const higherCount = await this.resultRepository
            .createQueryBuilder("r")
            .where("r.testId = :testId", { testId })
            .andWhere("r.totalScore > :score", { score: userResult.totalScore })
            .getCount();
        const total = await this.resultRepository.count({ where: { testId } });
        const rank = higherCount + 1;
        const percentile = total > 0 ? ((total - rank) / total) * 100 : 0;
        return { rank, percentile: Math.round(percentile * 100) / 100, total };
    }
    async recalculateRanks(testId) {
        await this.resultRepository.query(`UPDATE results SET rank = sub.row_num
       FROM (
         SELECT id, ROW_NUMBER() OVER (PARTITION BY test_id ORDER BY total_score DESC, created_at ASC) AS row_num
         FROM results
         WHERE test_id = $1
       ) sub
       WHERE results.id = sub.id`, [testId]);
        const keys = [`${LEADERBOARD_KEY_PREFIX}${testId}:*`];
        for (let i = 1; i <= 20; i++) {
            await this.cacheManager.del(`${LEADERBOARD_KEY_PREFIX}${testId}:page:${i}`);
        }
    }
};
exports.LeaderboardService = LeaderboardService;
exports.LeaderboardService = LeaderboardService = LeaderboardService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(result_entity_1.Result)),
    __param(1, (0, common_2.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [typeorm_2.Repository, Object])
], LeaderboardService);
//# sourceMappingURL=leaderboard.service.js.map