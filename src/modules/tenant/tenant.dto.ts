import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
  IsEmail,
  ValidateNested,
  Min,
  Max,
} from "class-validator";
import { Type } from "class-transformer";

class OperatingHoursDto {
  @IsString()
  @IsOptional()
  open?: string;

  @IsString()
  @IsOptional()
  close?: string;

  @IsBoolean()
  @IsOptional()
  closed?: boolean;
}

export class UpdateTenantDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  logo?: string;
}

export class UpdateTenantSettingsDto {
  // General Settings
  @IsString()
  @IsOptional()
  currency?: string;

  @IsString()
  @IsOptional()
  timezone?: string;

  @IsString()
  @IsOptional()
  date_format?: string;

  @IsString()
  @IsOptional()
  business_address?: string;

  @IsString()
  @IsOptional()
  business_phone?: string;

  @IsEmail()
  @IsOptional()
  business_email?: string;

  @ValidateNested()
  @Type(() => Object)
  @IsOptional()
  operating_hours?: {
    [key: string]: OperatingHoursDto;
  };

  // POS Settings
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  tax_rate?: number;

  @IsString()
  @IsOptional()
  receipt_footer?: string;

  @IsBoolean()
  @IsOptional()
  auto_print_receipt?: boolean;

  @IsBoolean()
  @IsOptional()
  require_customer_info?: boolean;

  @IsEnum(["cash", "card", "digital_wallet"])
  @IsOptional()
  default_payment_method?: "cash" | "card" | "digital_wallet";

  @IsBoolean()
  @IsOptional()
  quick_sale_enabled?: boolean;

  // Inventory Settings
  @IsNumber()
  @Min(0)
  @IsOptional()
  low_stock_threshold?: number;

  @IsBoolean()
  @IsOptional()
  auto_reorder?: boolean;

  @IsNumber()
  @Min(0)
  @IsOptional()
  reorder_point?: number;

  @IsBoolean()
  @IsOptional()
  track_serial_numbers?: boolean;

  @IsBoolean()
  @IsOptional()
  enable_barcode_scanning?: boolean;

  // Notification Settings
  @IsBoolean()
  @IsOptional()
  email_notifications?: boolean;

  @IsBoolean()
  @IsOptional()
  sms_notifications?: boolean;

  @IsBoolean()
  @IsOptional()
  low_stock_alerts?: boolean;

  @IsBoolean()
  @IsOptional()
  daily_sales_report?: boolean;

  @IsBoolean()
  @IsOptional()
  invoice_reminders?: boolean;

  // Integration Settings
  @IsBoolean()
  @IsOptional()
  stripe_enabled?: boolean;

  @IsString()
  @IsOptional()
  stripe_public_key?: string;

  @IsBoolean()
  @IsOptional()
  email_service_enabled?: boolean;

  @IsBoolean()
  @IsOptional()
  backup_enabled?: boolean;

  @IsBoolean()
  @IsOptional()
  api_access_enabled?: boolean;
}
