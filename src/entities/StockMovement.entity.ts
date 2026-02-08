import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm";
import { Product } from "./Product.entity";
import { User } from "./User.entity";

@Entity("stock_movements")
export class StockMovement {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  product_id: string;

  @ManyToOne(() => Product, (product) => product.stock_movements)
  @JoinColumn({ name: "product_id" })
  product: Product;

  @Column({ type: "varchar", length: 50 })
  type: "in" | "out" | "adjustment";

  @Column({ type: "int" })
  quantity: number;

  @Column({ type: "varchar", length: 255 })
  reference: string;

  @Column({ type: "text", nullable: true })
  notes?: string;

  @Column({ type: "uuid" })
  created_by: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: "created_by" })
  creator: User;

  @CreateDateColumn()
  created_at: Date;
}
