import { IsNotEmpty, IsOptional, IsString, IsInt, Min, Max } from 'class-validator';

export class CreatePlayerDTO {
  @IsNotEmpty() @IsString() name: string;
  @IsOptional() @IsInt() @Min(0) @Max(99) number?: number;
  @IsOptional() @IsString() position?: string;
  @IsOptional() @IsInt() @Min(150) @Max(250) heightCm?: number;
  @IsOptional() @IsInt() @Min(50) @Max(200) weightKg?: number;
  @IsOptional() @IsString() teamId?: string | null;
  @IsOptional() @IsString() photoUrl?: string;
  @IsNotEmpty() @IsString() season: string;
  @IsOptional() @IsInt() @Min(0) games?: number;
  @IsOptional() @Min(0) points?: number;
  @IsOptional() @Min(0) rebounds?: number;
  @IsOptional() @Min(0) assists?: number;
}
