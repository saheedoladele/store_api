import {
  IsString,
  IsEmail,
  IsOptional,
  IsNumber,
  IsDateString,
  IsEnum,
  IsArray,
  ValidateNested,
  Min,
  IsBoolean,
} from "class-validator";
import { Type } from "class-transformer";

export class EmergencyContactDto {
  @IsString()
  name: string;

  @IsString()
  relationship: string;

  @IsString()
  phone: string;

  @IsEmail()
  @IsOptional()
  email?: string;
}

export class CreateStaffDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsEnum(["manager", "cashier", "inventory_clerk", "sales_associate"])
  role: "manager" | "cashier" | "inventory_clerk" | "sales_associate";

  @IsString()
  @IsOptional()
  department?: string;

  @IsDateString()
  hire_date: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  salary?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  commission_rate?: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  permissions?: string[];

  @ValidateNested()
  @Type(() => EmergencyContactDto)
  @IsOptional()
  emergency_contact?: EmergencyContactDto;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  postal_code?: string;

  @IsBoolean()
  @IsOptional()
  create_user_account?: boolean;

  @IsString()
  @IsOptional()
  password?: string;
}

export class UpdateStaffDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsEnum(["manager", "cashier", "inventory_clerk", "sales_associate"])
  @IsOptional()
  role?: "manager" | "cashier" | "inventory_clerk" | "sales_associate";

  @IsString()
  @IsOptional()
  department?: string;

  @IsDateString()
  @IsOptional()
  hire_date?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  salary?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  commission_rate?: number;

  @IsEnum(["active", "inactive", "on_leave"])
  @IsOptional()
  status?: "active" | "inactive" | "on_leave";

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  permissions?: string[];

  @ValidateNested()
  @Type(() => EmergencyContactDto)
  @IsOptional()
  emergency_contact?: EmergencyContactDto;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  postal_code?: string;
}
