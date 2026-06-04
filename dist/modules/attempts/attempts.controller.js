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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttemptsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const attempts_service_1 = require("./attempts.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const save_answer_dto_1 = require("./dto/save-answer.dto");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let AttemptsController = class AttemptsController {
    constructor(attemptsService) {
        this.attemptsService = attemptsService;
    }
    async startAttempt(testId, userId, ip) {
        const data = await this.attemptsService.startAttempt(testId, userId, ip);
        return { success: true, data };
    }
    async getAttemptState(attemptId, userId) {
        const data = await this.attemptsService.getAttemptState(attemptId, userId);
        return { success: true, data };
    }
    async saveAnswer(attemptId, userId, dto) {
        const data = await this.attemptsService.saveAnswer(attemptId, userId, dto);
        return { success: true, data };
    }
    async pauseAttempt(attemptId, userId) {
        const data = await this.attemptsService.pauseAttempt(attemptId, userId);
        return { success: true, data };
    }
    async resumeAttempt(attemptId, userId) {
        const data = await this.attemptsService.resumeAttempt(attemptId, userId);
        return { success: true, data };
    }
    async submitAttempt(attemptId, userId) {
        const data = await this.attemptsService.submitAttempt(attemptId, userId);
        return { success: true, data };
    }
};
exports.AttemptsController = AttemptsController;
__decorate([
    (0, common_1.Post)(":testId/start"),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: "Start or resume a test attempt" }),
    __param(0, (0, common_1.Param)("testId")),
    __param(1, (0, current_user_decorator_1.CurrentUser)("id")),
    __param(2, (0, common_1.Ip)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AttemptsController.prototype, "startAttempt", null);
__decorate([
    (0, common_1.Get)("attempts/:attemptId/state"),
    (0, swagger_1.ApiOperation)({ summary: "Get current attempt state (server-authoritative)" }),
    __param(0, (0, common_1.Param)("attemptId")),
    __param(1, (0, current_user_decorator_1.CurrentUser)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AttemptsController.prototype, "getAttemptState", null);
__decorate([
    (0, common_1.Post)("attempts/:attemptId/answer"),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: "Save an answer for a question" }),
    __param(0, (0, common_1.Param)("attemptId")),
    __param(1, (0, current_user_decorator_1.CurrentUser)("id")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, save_answer_dto_1.SaveAnswerDto]),
    __metadata("design:returntype", Promise)
], AttemptsController.prototype, "saveAnswer", null);
__decorate([
    (0, common_1.Post)("attempts/:attemptId/pause"),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: "Pause an in-progress attempt" }),
    __param(0, (0, common_1.Param)("attemptId")),
    __param(1, (0, current_user_decorator_1.CurrentUser)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AttemptsController.prototype, "pauseAttempt", null);
__decorate([
    (0, common_1.Post)("attempts/:attemptId/resume"),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: "Resume a paused attempt" }),
    __param(0, (0, common_1.Param)("attemptId")),
    __param(1, (0, current_user_decorator_1.CurrentUser)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AttemptsController.prototype, "resumeAttempt", null);
__decorate([
    (0, common_1.Post)("attempts/:attemptId/submit"),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: "Submit an attempt" }),
    __param(0, (0, common_1.Param)("attemptId")),
    __param(1, (0, current_user_decorator_1.CurrentUser)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AttemptsController.prototype, "submitAttempt", null);
exports.AttemptsController = AttemptsController = __decorate([
    (0, swagger_1.ApiTags)("attempts"),
    (0, swagger_1.ApiBearerAuth)("JWT"),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)("tests"),
    __metadata("design:paramtypes", [attempts_service_1.AttemptsService])
], AttemptsController);
//# sourceMappingURL=attempts.controller.js.map