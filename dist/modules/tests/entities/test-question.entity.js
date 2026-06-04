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
exports.TestQuestion = void 0;
const typeorm_1 = require("typeorm");
const test_entity_1 = require("./test.entity");
const question_entity_1 = require("../../questions/entities/question.entity");
let TestQuestion = class TestQuestion {
};
exports.TestQuestion = TestQuestion;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], TestQuestion.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)("uuid"),
    __metadata("design:type", String)
], TestQuestion.prototype, "testId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => test_entity_1.Test, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "testId" }),
    __metadata("design:type", test_entity_1.Test)
], TestQuestion.prototype, "test", void 0);
__decorate([
    (0, typeorm_1.Column)("uuid"),
    __metadata("design:type", String)
], TestQuestion.prototype, "sectionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => test_entity_1.TestSection, (s) => s.testQuestions, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "sectionId" }),
    __metadata("design:type", test_entity_1.TestSection)
], TestQuestion.prototype, "section", void 0);
__decorate([
    (0, typeorm_1.Column)("uuid"),
    __metadata("design:type", String)
], TestQuestion.prototype, "questionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => question_entity_1.Question, { eager: true }),
    (0, typeorm_1.JoinColumn)({ name: "questionId" }),
    __metadata("design:type", question_entity_1.Question)
], TestQuestion.prototype, "question", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", default: 0 }),
    __metadata("design:type", Number)
], TestQuestion.prototype, "orderIndex", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], TestQuestion.prototype, "marks", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], TestQuestion.prototype, "negativeMarks", void 0);
exports.TestQuestion = TestQuestion = __decorate([
    (0, typeorm_1.Entity)("test_questions"),
    (0, typeorm_1.Unique)(["testId", "questionId"]),
    (0, typeorm_1.Index)(["testId"])
], TestQuestion);
//# sourceMappingURL=test-question.entity.js.map