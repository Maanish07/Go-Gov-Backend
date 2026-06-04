import { Repository } from "typeorm";
import { DataSource } from "typeorm";
import { Attempt } from "../attempts/entities/attempt.entity";
import { AttemptAnswer } from "../attempts/entities/attempt-answer.entity";
import { Test } from "../tests/entities/test.entity";
import { Result } from "./entities/result.entity";
export declare class ResultsService {
    private readonly attemptRepository;
    private readonly answerRepository;
    private readonly testRepository;
    private readonly resultRepository;
    private readonly dataSource;
    constructor(attemptRepository: Repository<Attempt>, answerRepository: Repository<AttemptAnswer>, testRepository: Repository<Test>, resultRepository: Repository<Result>, dataSource: DataSource);
    calculateResult(attemptId: string): Promise<Result>;
    getResult(attemptId: string, userId: string): Promise<Result>;
}
