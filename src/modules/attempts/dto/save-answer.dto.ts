import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsInt,
  Min,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class SaveAnswerDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  questionId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  selectedOptionId?: string;

  @ApiProperty({
    enum: ["not_visited", "visited", "answered", "marked", "answered_marked"],
  })
  @IsEnum(["not_visited", "visited", "answered", "marked", "answered_marked"])
  status: string;

  @ApiProperty({ description: "Seconds spent on this question" })
  @IsInt()
  @Min(0)
  timeSpent: number;
}
