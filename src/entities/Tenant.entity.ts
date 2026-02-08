import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";
import { User } from "./User.entity";
import { Product } from "./Product.entity";
import { Category } from "./Category.entity";

@Entity("tenants")
export class Tenant {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 255 })
  name: string;

  @Column({ type: "varchar", length: 255, unique: true })
  slug: string;

  @Column({ type: "text", nullable: true })
  logo?: string;

  @Column({ type: "jsonb" })
  settings: {
    // General Settings
    currency: string;
    timezone: string;
    date_format: string;
    business_address: string;
    business_phone: string;
    business_email: string;
    operating_hours: {
      [key: string]: { open: string; close: string; closed: boolean };
    };
    // POS Settings
    tax_rate: number;
    receipt_footer: string;
    auto_print_receipt: boolean;
    require_customer_info: boolean;
    default_payment_method: "cash" | "card" | "digital_wallet";
    quick_sale_enabled: boolean;
    // Inventory Settings
    low_stock_threshold: number;
    auto_reorder: boolean;
    reorder_point: number;
    track_serial_numbers: boolean;
    enable_barcode_scanning: boolean;
    // Notification Settings
    email_notifications: boolean;
    sms_notifications: boolean;
    low_stock_alerts: boolean;
    daily_sales_report: boolean;
    invoice_reminders: boolean;
    // Integration Settings
    stripe_enabled: boolean;
    stripe_public_key?: string;
    email_service_enabled: boolean;
    backup_enabled: boolean;
    api_access_enabled: boolean;
  };

  @Column({ type: "jsonb" })
  subscription: {
    plan: "free" | "basic" | "premium";
    status: "active" | "cancelled" | "past_due";
    current_period_end: string;
    stripe_subscription_id?: string;
  };

  @OneToMany(() => User, (user) => user.tenant)
  users: User[];

  @OneToMany(() => Product, (product) => product.tenant)
  products: Product[];

  @OneToMany(() => Category, (category) => category.tenant)
  categories: Category[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
