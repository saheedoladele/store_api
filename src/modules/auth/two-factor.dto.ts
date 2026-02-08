import { IsString, IsNotEmpty } from "class-validator";

export class VerifyTwoFactorDto {
  @IsString()
  @IsNotEmpty()
  code: string;
}

export class DisableTwoFactorDto {
  @IsString()
  @IsNotEmpty()
  password: string;
}
