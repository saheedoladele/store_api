import {
  IsString,
  IsNumber,
  IsOptional,
  IsUUID,
  IsArray,
  ValidateNested,
  Min,
  IsEnum,
} from "class-validator";
import { Type } from "class-transformer";

export class SaleItemDto {
  @IsUUID()
  product_id: string;

  @IsUUID()
  @IsOptional()
  variant_id?: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  unit_price: number;
}

export class CreateSaleDto {
  @IsUUID()
  @IsOptional()
  customer_id?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SaleItemDto)
  items: SaleItemDto[];

  @IsNumber()
  @Min(0)
  @IsOptional()
  discount_amount?: number;

  @IsEnum(["cash", "card", "digital_wallet", "store_credit"])
  payment_method: "cash" | "card" | "digital_wallet" | "store_credit";
}
