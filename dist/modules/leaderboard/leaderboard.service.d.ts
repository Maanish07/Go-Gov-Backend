import { Repository } from "typeorm";
import { Cache } from "cache-manager";
import { Result } from "../results/entities/result.entity";
export declare class LeaderboardService {
    private readonly resultRepository;
    private readonly cacheManager;
    private readonly logger;
    constructor(resultRepository: Repository<Result>, cacheManager: Cache);
    updateLeaderboard(attemptId: string, result: Result): Promise<void>;
    getLeaderboard(testId: string, page?: number, limit?: number): Promise<any>;
    getUserRank(testId: string, userId: string): Promise<{
        rank: number;
        percentile: number;
        total: number;
    }>;
    private recalculateRanks;
}
