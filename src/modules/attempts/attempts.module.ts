import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Attempt } from "./entities/attempt.entity";
import { AttemptAnswer } from "./entities/attempt-answer.entity";
import { Test } from "../tests/entities/test.entity";
import { TestQuestion } from "../tests/entities/test-question.entity";
import { Question } from "../questions/entities/question.entity";
import { Result } from "../results/entities/result.entity";
import { AttemptsService } from "./attempts.service";
import { AttemptsController } from "./attempts.controller";
import { ResultsService } from "../results/results.service";
import { LeaderboardService } from "../leaderboard/leaderboard.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Attempt,
      AttemptAnswer,
      Test,
      TestQuestion,
      Question,
      Result,
    ]),
  ],
  controllers: [AttemptsController],
  providers: [AttemptsService, ResultsService, LeaderboardService],
  exports: [AttemptsService],
})
export class AttemptsModule {}
