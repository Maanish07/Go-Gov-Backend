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
exports.TestQuestion = exports.TestSection = exports.Test = exports.TestStatus = exports.TestType = void 0;
const typeorm_1 = require("typeorm");
var TestType;
(function (TestType) {
    TestType["FULL_LENGTH"] = "full_length";
    TestType["SECTIONAL"] = "sectional";
    TestType["SUBJECT_WISE"] = "subject_wise";
    TestType["PREVIOUS_YEAR"] = "previous_year";
    TestType["MOCK"] = "mock";
    TestType["PRACTICE"] = "practice";
})(TestType || (exports.TestType = TestType = {}));
var TestStatus;
(function (TestStatus) {
    TestStatus["DRAFT"] = "draft";
    TestStatus["PUBLISHED"] = "published";
    TestStatus["ARCHIVED"] = "archived";
})(TestStatus || (exports.TestStatus = TestStatus = {}));
let Test = class Test {
};
exports.Test = Test;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Test.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Test.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true }),
    __metadata("design:type", String)
], Test.prototype, "slug", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], Test.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "enum", enum: TestType, default: TestType.MOCK }),
    __metadata("design:type", String)
], Test.prototype, "testType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "enum", enum: TestStatus, default: TestStatus.DRAFT }),
    __metadata("design:type", String)
], Test.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)("uuid", { nullable: true }),
    __metadata("design:type", String)
], Test.prototype, "categoryId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", default: 60 }),
    __metadata("design:type", Number)
], Test.prototype, "duration", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", default: 0 }),
    __metadata("design:type", Number)
], Test.prototype, "totalQuestions", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 8, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Test.prototype, "totalMarks", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 5, scale: 2, default: 33.33 }),
    __metadata("design:type", Number)
], Test.prototype, "passingPercentage", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], Test.prototype, "isFree", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: true }),
    __metadata("design:type", Boolean)
], Test.prototype, "showResult", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: true }),
    __metadata("design:type", Boolean)
], Test.prototype, "showSolutions", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], Test.prototype, "shuffleQuestions", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], Test.prototype, "shuffleOptions", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], Test.prototype, "pauseAllowed", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", default: 1 }),
    __metadata("design:type", Number)
], Test.prototype, "maxPauses", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", nullable: true }),
    __metadata("design:type", Number)
], Test.prototype, "maxAttempts", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "timestamp", nullable: true }),
    __metadata("design:type", Date)
], Test.prototype, "availableFrom", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "timestamp", nullable: true }),
    __metadata("design:type", Date)
], Test.prototype, "availableTo", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Test.prototype, "thumbnailUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", default: 0 }),
    __metadata("design:type", Number)
], Test.prototype, "attemptCount", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => TestSection, (s) => s.test, { cascade: true }),
    __metadata("design:type", Array)
], Test.prototype, "sections", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Test.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Test.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Test.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)(),
    __metadata("design:type", Date)
], Test.prototype, "deletedAt", void 0);
exports.Test = Test = __decorate([
    (0, typeorm_1.Entity)("tests"),
    (0, typeorm_1.Index)(["categoryId", "status"])
], Test);
let TestSection = class TestSection {
};
exports.TestSection = TestSection;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], TestSection.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)("uuid"),
    __metadata("design:type", String)
], TestSection.prototype, "testId", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], TestSection.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", default: 0 }),
    __metadata("design:type", Number)
], TestSection.prototype, "orderIndex", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", nullable: true }),
    __metadata("design:type", Number)
], TestSection.prototype, "timeLimitMinutes", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => TestQuestion, (tq) => tq.section, { cascade: true }),
    __metadata("design:type", Array)
], TestSection.prototype, "testQuestions", void 0);
exports.TestSection = TestSection = __decorate([
    (0, typeorm_1.Entity)("test_sections")
], TestSection);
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
    (0, typeorm_1.Column)("uuid"),
    __metadata("design:type", String)
], TestQuestion.prototype, "sectionId", void 0);
__decorate([
    (0, typeorm_1.Column)("uuid"),
    __metadata("design:type", String)
], TestQuestion.prototype, "questionId", void 0);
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
    (0, typeorm_1.Index)(["testId", "questionId"], { unique: true })
], TestQuestion);
//# sourceMappingURL=test.entity.js.map