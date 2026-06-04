"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttemptsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const attempt_entity_1 = require("./entities/attempt.entity");
const attempt_answer_entity_1 = require("./entities/attempt-answer.entity");
const test_entity_1 = require("../tests/entities/test.entity");
const test_question_entity_1 = require("../tests/entities/test-question.entity");
const question_entity_1 = require("../questions/entities/question.entity");
const result_entity_1 = require("../results/entities/result.entity");
const attempts_service_1 = require("./attempts.service");
const attempts_controller_1 = require("./attempts.controller");
const results_service_1 = require("../results/results.service");
const leaderboard_service_1 = require("../leaderboard/leaderboard.service");
let AttemptsModule = class AttemptsModule {
};
exports.AttemptsModule = AttemptsModule;
exports.AttemptsModule = AttemptsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                attempt_entity_1.Attempt,
                attempt_answer_entity_1.AttemptAnswer,
                test_entity_1.Test,
                test_question_entity_1.TestQuestion,
                question_entity_1.Question,
                result_entity_1.Result,
            ]),
        ],
        controllers: [attempts_controller_1.AttemptsController],
        providers: [attempts_service_1.AttemptsService, results_service_1.ResultsService, leaderboard_service_1.LeaderboardService],
        exports: [attempts_service_1.AttemptsService],
    })
], AttemptsModule);
//# sourceMappingURL=attempts.module.js.map