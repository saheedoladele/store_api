import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";
import { Sale } from "./Sale.entity";

@Entity("customers")
export class Customer {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 255 })
  name: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  email?: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  phone?: string;

  @Column({ type: "text", nullable: true })
  address?: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  city?: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  postal_code?: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  country?: string;

  @Column({ type: "date", nullable: true })
  date_of_birth?: Date;

  @Column({
    type: "varchar",
    length: 20,
    nullable: true,
  })
  gender?: "male" | "female" | "other";

  @Column({ type: "int", default: 0 })
  total_purchases: number;

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  total_spent: number;

  @Column({ type: "int", default: 0 })
  loyalty_points: number;

  @Column({
    type: "varchar",
    length: 20,
    default: "bronze",
  })
  membership_tier: "bronze" | "silver" | "gold" | "platinum";

  @Column({ type: "timestamp", nullable: true })
  last_visit?: Date;

  @Column({ type: "text", nullable: true })
  notes?: string;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @OneToMany(() => Sale, (sale) => sale.customer)
  sales: Sale[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
