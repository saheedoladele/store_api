import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm";
import { Return } from "./Return.entity";
import { SaleItem } from "./SaleItem.entity";
import { Product } from "./Product.entity";
import { ProductVariant } from "./ProductVariant.entity";

@Entity("return_items")
export class ReturnItem {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  return_id: string;

  @ManyToOne(() => Return, (returnEntity) => returnEntity.items, { onDelete: "CASCADE" })
  @JoinColumn({ name: "return_id" })
  return: Return;

  @Column({ type: "uuid" })
  sale_item_id: string;

  @ManyToOne(() => SaleItem)
  @JoinColumn({ name: "sale_item_id" })
  sale_item: SaleItem;

  @Column({ type: "uuid" })
  product_id: string;

  @ManyToOne(() => Product)
  @JoinColumn({ name: "product_id" })
  product: Product;

  @Column({ type: "uuid", nullable: true })
  variant_id?: string;

  @ManyToOne(() => ProductVariant, { nullable: true })
  @JoinColumn({ name: "variant_id" })
  variant?: ProductVariant;

  @Column({ type: "int" })
  quantity: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  unit_price: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  refund_amount: number;

  // For exchanges: the product being exchanged for
  @Column({ type: "uuid", nullable: true })
  exchange_product_id?: string;

  @ManyToOne(() => Product, { nullable: true })
  @JoinColumn({ name: "exchange_product_id" })
  exchange_product?: Product;

  @Column({ type: "uuid", nullable: true })
  exchange_variant_id?: string;

  @ManyToOne(() => ProductVariant, { nullable: true })
  @JoinColumn({ name: "exchange_variant_id" })
  exchange_variant?: ProductVariant;

  @Column({ type: "int", nullable: true })
  exchange_quantity?: number;

  @CreateDateColumn()
  created_at: Date;
}
