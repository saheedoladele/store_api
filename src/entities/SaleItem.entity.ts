import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm";
import { Sale } from "./Sale.entity";
import { Product } from "./Product.entity";
import { ProductVariant } from "./ProductVariant.entity";

@Entity("sale_items")
export class SaleItem {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  sale_id: string;

  @ManyToOne(() => Sale, (sale) => sale.items, { onDelete: "CASCADE" })
  @JoinColumn({ name: "sale_id" })
  sale: Sale;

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
  total_price: number;

  @CreateDateColumn()
  created_at: Date;
}
