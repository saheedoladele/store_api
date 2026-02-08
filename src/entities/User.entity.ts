import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Tenant } from "./Tenant.entity";
import { Exclude } from "class-transformer";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email: string;

  @Column({ type: "varchar", length: 255 })
  @Exclude()
  password: string;

  @Column({ type: "varchar", length: 255 })
  name: string;

  @Column({
    type: "varchar",
    length: 50,
    default: "staff",
  })
  role: "owner" | "admin" | "staff";

  @Column({ type: "uuid" })
  tenant_id: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.users)
  @JoinColumn({ name: "tenant_id" })
  tenant: Tenant;

  @Column({ type: "uuid", nullable: true })
  staff_id?: string;

  @Column({ type: "simple-array", default: "" })
  permissions: string[];

  @Column({ type: "varchar", length: 255, nullable: true })
  @Exclude()
  reset_password_token: string | null;

  @Column({ type: "timestamp", nullable: true })
  reset_password_expires: Date | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  @Exclude()
  two_factor_secret: string | null;

  @Column({ type: "boolean", default: false })
  two_factor_enabled: boolean;

  @Column({ type: "simple-array", nullable: true })
  @Exclude()
  two_factor_backup_codes: string[] | null;

  @CreateDateColumn()
  created_at: Date;
}
