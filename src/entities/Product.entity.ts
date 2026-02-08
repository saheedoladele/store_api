import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { Tenant } from "./Tenant.entity";
import { Category } from "./Category.entity";
import { ProductVariant } from "./ProductVariant.entity";
import { StockMovement } from "./StockMovement.entity";
import { SaleItem } from "./SaleItem.entity";

@Entity("products")
export class Product {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  tenant_id: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.products)
  @JoinColumn({ name: "tenant_id" })
  tenant: Tenant;

  @Column({ type: "varchar", length: 255 })
  name: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({ type: "varchar", length: 100, unique: true })
  sku: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  barcode?: string;

  @Column({ type: "uuid", nullable: true })
  category_id?: string;

  @ManyToOne(() => Category, (category) => category.products, {
    nullable: true,
  })
  @JoinColumn({ name: "category_id" })
  category?: Category;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  cost: number;

  @Column({ type: "int", default: 0 })
  stock_quantity: number;

  @Column({ type: "int", default: 0 })
  min_stock_level: number;

  @OneToMany(() => ProductVariant, (variant) => variant.product)
  variants: ProductVariant[];

  @OneToMany(() => StockMovement, (movement) => movement.product)
  stock_movements: StockMovement[];

  @OneToMany(() => SaleItem, (saleItem) => saleItem.product)
  sale_items: SaleItem[];

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
