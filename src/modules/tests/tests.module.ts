import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Test } from "./entities/test.entity";
import { TestQuestion } from "./entities/test-question.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Test, TestQuestion])],
  exports: [TypeOrmModule],
})
export class TestsModule {}
