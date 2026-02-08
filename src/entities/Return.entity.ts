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
import { Sale } from "./Sale.entity";
import { Customer } from "./Customer.entity";
import { User } from "./User.entity";
import { ReturnItem } from "./ReturnItem.entity";

@Entity("returns")
export class Return {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  sale_id: string;

  @ManyToOne(() => Sale)
  @JoinColumn({ name: "sale_id" })
  sale: Sale;

  @Column({ type: "uuid", nullable: true })
  customer_id?: string;

  @ManyToOne(() => Customer, { nullable: true })
  @JoinColumn({ name: "customer_id" })
  customer?: Customer;

  @Column({ type: "uuid" })
  created_by: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: "created_by" })
  creator: User;

  @OneToMany(() => ReturnItem, (returnItem) => returnItem.return, { cascade: true })
  items: ReturnItem[];

  @Column({
    type: "varchar",
    length: 50,
  })
  type: "full_return" | "partial_return" | "exchange";

  @Column({ type: "decimal", precision: 10, scale: 2 })
  refund_amount: number;

  @Column({
    type: "varchar",
    length: 50,
    default: "cash",
  })
  refund_method: "cash" | "card" | "digital_wallet" | "store_credit";

  @Column({
    type: "varchar",
    length: 50,
    default: "pending",
  })
  status: "pending" | "approved" | "rejected" | "completed";

  @Column({ type: "text", nullable: true })
  reason?: string;

  @Column({ type: "text", nullable: true })
  notes?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
