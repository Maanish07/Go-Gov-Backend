import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Result } from "../results/entities/result.entity";
import { LeaderboardService } from "./leaderboard.service";

@Module({
  imports: [TypeOrmModule.forFeature([Result])],
  providers: [LeaderboardService],
  exports: [LeaderboardService],
})
export class LeaderboardModule {}
