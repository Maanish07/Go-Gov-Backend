import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Result } from "./entities/result.entity";
import { Attempt } from "../attempts/entities/attempt.entity";
import { AttemptAnswer } from "../attempts/entities/attempt-answer.entity";
import { Test } from "../tests/entities/test.entity";
import { ResultsService } from "./results.service";

@Module({
  imports: [TypeOrmModule.forFeature([Result, Attempt, AttemptAnswer, Test])],
  providers: [ResultsService],
  exports: [ResultsService, TypeOrmModule],
})
export class ResultsModule {}
