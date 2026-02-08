import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from "typeorm";
import { User } from "./User.entity";
import { Tenant } from "./Tenant.entity";

@Entity("activity_logs")
@Index(["tenant_id", "created_at"])
@Index(["user_id", "created_at"])
@Index(["action", "created_at"])
export class ActivityLog {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  tenant_id: string;

  @ManyToOne(() => Tenant)
  @JoinColumn({ name: "tenant_id" })
  tenant: Tenant;

  @Column({ type: "uuid" })
  user_id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column({ type: "varchar", length: 100 })
  action: string; // e.g., "product.created", "sale.completed", "customer.updated"

  @Column({ type: "varchar", length: 50 })
  entity_type: string; // e.g., "product", "sale", "customer", "category", "staff"

  @Column({ type: "uuid", nullable: true })
  entity_id?: string; // ID of the affected entity

  @Column({ type: "text", nullable: true })
  description?: string; // Human-readable description

  @Column({ type: "jsonb", nullable: true })
  metadata?: Record<string, any>; // Additional data like old/new values, IP address, etc.

  @Column({ type: "varchar", length: 50, default: "info" })
  severity: "info" | "warning" | "error" | "success";

  @Column({ type: "varchar", length: 45, nullable: true })
  ip_address?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  user_agent?: string;

  @CreateDateColumn()
  created_at: Date;
}
