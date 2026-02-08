import { IsArray, IsString, IsNotEmpty, ArrayNotEmpty } from "class-validator";

export class UpdatePermissionsDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  permissions: string[];
}
