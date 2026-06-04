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
exports.Attempt = exports.AttemptStatus = void 0;
const typeorm_1 = require("typeorm");
var AttemptStatus;
(function (AttemptStatus) {
    AttemptStatus["IN_PROGRESS"] = "in_progress";
    AttemptStatus["PAUSED"] = "paused";
    AttemptStatus["SUBMITTED"] = "submitted";
    AttemptStatus["TIMED_OUT"] = "timed_out";
    AttemptStatus["ABANDONED"] = "abandoned";
})(AttemptStatus || (exports.AttemptStatus = AttemptStatus = {}));
let Attempt = class Attempt {
};
exports.Attempt = Attempt;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Attempt.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)("uuid"),
    __metadata("design:type", String)
], Attempt.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)("uuid"),
    __metadata("design:type", String)
], Attempt.prototype, "testId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: "enum",
        enum: AttemptStatus,
        default: AttemptStatus.IN_PROGRESS,
    }),
    __metadata("design:type", String)
], Attempt.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", default: 0 }),
    __metadata("design:type", Number)
], Attempt.prototype, "timeRemaining", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", nullable: true }),
    __metadata("design:type", Number)
], Attempt.prototype, "timeSpent", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 45, nullable: true }),
    __metadata("design:type", String)
], Attempt.prototype, "ipAddress", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], Attempt.prototype, "totalPauses", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "timestamp", nullable: true }),
    __metadata("design:type", Date)
], Attempt.prototype, "startedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "timestamp", nullable: true }),
    __metadata("design:type", Date)
], Attempt.prototype, "pausedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "timestamp", nullable: true }),
    __metadata("design:type", Date)
], Attempt.prototype, "resumedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "timestamp", nullable: true }),
    __metadata("design:type", Date)
], Attempt.prototype, "submittedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Attempt.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Attempt.prototype, "updatedAt", void 0);
exports.Attempt = Attempt = __decorate([
    (0, typeorm_1.Entity)("attempts"),
    (0, typeorm_1.Index)(["userId", "testId"]),
    (0, typeorm_1.Index)(["userId", "status"])
], Attempt);
//# sourceMappingURL=attempt.entity.js.map