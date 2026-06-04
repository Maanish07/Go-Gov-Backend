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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttemptAnswer = exports.QuestionStatus = void 0;
const typeorm_1 = require("typeorm");
var QuestionStatus;
(function (QuestionStatus) {
    QuestionStatus["NOT_VISITED"] = "not_visited";
    QuestionStatus["VISITED"] = "visited";
    QuestionStatus["ANSWERED"] = "answered";
    QuestionStatus["MARKED"] = "marked";
    QuestionStatus["ANSWERED_MARKED"] = "answered_marked";
})(QuestionStatus || (exports.QuestionStatus = QuestionStatus = {}));
let AttemptAnswer = class AttemptAnswer {
};
exports.AttemptAnswer = AttemptAnswer;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], AttemptAnswer.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)("uuid"),
    __metadata("design:type", String)
], AttemptAnswer.prototype, "attemptId", void 0);
__decorate([
    (0, typeorm_1.Column)("uuid"),
    __metadata("design:type", String)
], AttemptAnswer.prototype, "questionId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "uuid", nullable: true }),
    __metadata("design:type", String)
], AttemptAnswer.prototype, "selectedOptionId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: "enum",
        enum: QuestionStatus,
        default: QuestionStatus.NOT_VISITED,
    }),
    __metadata("design:type", String)
], AttemptAnswer.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], AttemptAnswer.prototype, "flagged", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", default: 0 }),
    __metadata("design:type", Number)
], AttemptAnswer.prototype, "timeSpent", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "timestamp", nullable: true }),
    __metadata("design:type", Date)
], AttemptAnswer.prototype, "answeredAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], AttemptAnswer.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], AttemptAnswer.prototype, "updatedAt", void 0);
exports.AttemptAnswer = AttemptAnswer = __decorate([
    (0, typeorm_1.Entity)("attempt_answers"),
    (0, typeorm_1.Unique)(["attemptId", "questionId"]),
    (0, typeorm_1.Index)(["attemptId"])
], AttemptAnswer);
//# sourceMappingURL=attempt-answer.entity.js.map