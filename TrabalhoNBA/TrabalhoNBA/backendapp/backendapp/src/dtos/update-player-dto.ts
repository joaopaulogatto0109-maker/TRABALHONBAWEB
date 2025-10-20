import { IsOptional, IsString, IsInt, IsNotEmpty, Min } from 'class-validator';

export class UpdatePlayerDTO {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsInt() number?: number;
  @IsOptional() @IsInt() weightKg?: number;
  @IsOptional() @IsInt() heightCm?: number;
  @IsOptional() @IsString() position?: string;
  @IsOptional() @IsString() teamId?: string | null;
  @IsOptional() @IsString() photoUrl?: string;
  @IsNotEmpty() @IsString() season: string;
  @IsOptional() @IsInt() @Min(0) games?: number;
  @IsOptional() @Min(0) points?: number;
  @IsOptional() @Min(0) rebounds?: number;
  @IsOptional() @Min(0) assists?: number;
}
