import {
  IsString,
  IsUUID,
  IsEnum,
  IsNumber,
  IsOptional,
  IsArray,
  ValidateNested,
  Min,
  IsInt,
} from "class-validator";
import { Type } from "class-transformer";

export class ReturnItemDto {
  @IsUUID()
  sale_item_id: string;

  @IsInt()
  @Min(1)
  quantity: number;

  // For exchanges
  @IsUUID()
  @IsOptional()
  exchange_product_id?: string;

  @IsUUID()
  @IsOptional()
  exchange_variant_id?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  exchange_quantity?: number;
}

export class CreateReturnDto {
  @IsUUID()
  sale_id: string;

  @IsEnum(["full_return", "partial_return", "exchange"])
  type: "full_return" | "partial_return" | "exchange";

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReturnItemDto)
  items: ReturnItemDto[];

  @IsEnum(["cash", "card", "digital_wallet", "store_credit"])
  @IsOptional()
  refund_method?: "cash" | "card" | "digital_wallet" | "store_credit";

  @IsString()
  @IsOptional()
  reason?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateReturnStatusDto {
  @IsEnum(["pending", "approved", "rejected", "completed"])
  status: "pending" | "approved" | "rejected" | "completed";

  @IsString()
  @IsOptional()
  notes?: string;
}
