import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Tenant } from "./Tenant.entity";

@Entity("staff")
export class Staff {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  tenant_id: string;

  @ManyToOne(() => Tenant)
  @JoinColumn({ name: "tenant_id" })
  tenant: Tenant;

  @Column({ type: "varchar", length: 255 })
  name: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  phone?: string;

  @Column({
    type: "varchar",
    length: 50,
  })
  role: "manager" | "cashier" | "inventory_clerk" | "sales_associate";

  @Column({ type: "varchar", length: 100, nullable: true })
  department?: string;

  @Column({ type: "date" })
  hire_date: Date;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  salary?: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  commission_rate?: number;

  @Column({
    type: "varchar",
    length: 20,
    default: "active",
  })
  status: "active" | "inactive" | "on_leave";

  @Column({ type: "simple-array", default: "" })
  permissions: string[];

  @Column({ type: "timestamp", nullable: true })
  last_login?: Date;

  @Column({ type: "jsonb", nullable: true })
  emergency_contact?: {
    name: string;
    relationship: string;
    phone: string;
    email?: string;
  };

  @Column({ type: "text", nullable: true })
  address?: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  city?: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  postal_code?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
