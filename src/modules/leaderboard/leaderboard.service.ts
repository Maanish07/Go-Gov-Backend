import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Inject } from "@nestjs/common";
import { Cache } from "cache-manager";
import { Result } from "../results/entities/result.entity";

const LEADERBOARD_KEY_PREFIX = "leaderboard:";

@Injectable()
export class LeaderboardService {
  private readonly logger = new Logger(LeaderboardService.name);

  constructor(
    @InjectRepository(Result)
    private readonly resultRepository: Repository<Result>,
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
  ) {}

  async updateLeaderboard(attemptId: string, result: Result) {
    try {
      // Recalculate ranks for this test
      await this.recalculateRanks(result.testId);
    } catch (err) {
      this.logger.error(
        `Failed to update leaderboard for attempt ${attemptId}`,
        err,
      );
    }
  }

  async getLeaderboard(testId: string, page = 1, limit = 50) {
    const cacheKey = `${LEADERBOARD_KEY_PREFIX}${testId}:page:${page}`;
    const cached = await this.cacheManager.get<any>(cacheKey);
    if (cached) return cached;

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

    await this.cacheManager.set(cacheKey, data, 300); // 5 min cache
    return data;
  }

  async getUserRank(testId: string, userId: string) {
    const userResult = await this.resultRepository.findOne({
      where: { testId, userId },
      order: { totalScore: "DESC" },
    });
    if (!userResult) return null;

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

  private async recalculateRanks(testId: string) {
    // Update rank column for all results of this test using window function
    await this.resultRepository.query(
      `UPDATE results SET rank = sub.row_num
       FROM (
         SELECT id, ROW_NUMBER() OVER (PARTITION BY test_id ORDER BY total_score DESC, created_at ASC) AS row_num
         FROM results
         WHERE test_id = $1
       ) sub
       WHERE results.id = sub.id`,
      [testId],
    );

    // Invalidate cache
    const keys = [`${LEADERBOARD_KEY_PREFIX}${testId}:*`];
    // Note: pattern deletion not directly supported in cache-manager v5; iterate pages
    for (let i = 1; i <= 20; i++) {
      await this.cacheManager.del(
        `${LEADERBOARD_KEY_PREFIX}${testId}:page:${i}`,
      );
    }
  }
}
