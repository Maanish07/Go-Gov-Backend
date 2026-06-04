import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  Ip,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { AttemptsService } from "./attempts.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { SaveAnswerDto } from "./dto/save-answer.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";

@ApiTags("attempts")
@ApiBearerAuth("JWT")
@UseGuards(JwtAuthGuard)
@Controller("tests")
export class AttemptsController {
  constructor(private readonly attemptsService: AttemptsService) {}

  @Post(":testId/start")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Start or resume a test attempt" })
  async startAttempt(
    @Param("testId") testId: string,
    @CurrentUser("id") userId: string,
    @Ip() ip: string,
  ) {
    const data = await this.attemptsService.startAttempt(testId, userId, ip);
    return { success: true, data };
  }

  @Get("attempts/:attemptId/state")
  @ApiOperation({ summary: "Get current attempt state (server-authoritative)" })
  async getAttemptState(
    @Param("attemptId") attemptId: string,
    @CurrentUser("id") userId: string,
  ) {
    const data = await this.attemptsService.getAttemptState(attemptId, userId);
    return { success: true, data };
  }

  @Post("attempts/:attemptId/answer")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Save an answer for a question" })
  async saveAnswer(
    @Param("attemptId") attemptId: string,
    @CurrentUser("id") userId: string,
    @Body() dto: SaveAnswerDto,
  ) {
    const data = await this.attemptsService.saveAnswer(attemptId, userId, dto);
    return { success: true, data };
  }

  @Post("attempts/:attemptId/pause")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Pause an in-progress attempt" })
  async pauseAttempt(
    @Param("attemptId") attemptId: string,
    @CurrentUser("id") userId: string,
  ) {
    const data = await this.attemptsService.pauseAttempt(attemptId, userId);
    return { success: true, data };
  }

  @Post("attempts/:attemptId/resume")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Resume a paused attempt" })
  async resumeAttempt(
    @Param("attemptId") attemptId: string,
    @CurrentUser("id") userId: string,
  ) {
    const data = await this.attemptsService.resumeAttempt(attemptId, userId);
    return { success: true, data };
  }

  @Post("attempts/:attemptId/submit")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Submit an attempt" })
  async submitAttempt(
    @Param("attemptId") attemptId: string,
    @CurrentUser("id") userId: string,
  ) {
    const data = await this.attemptsService.submitAttempt(attemptId, userId);
    return { success: true, data };
  }
}
