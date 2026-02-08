import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateReturnsTables1770600000000 implements MigrationInterface {
  name = "CreateReturnsTables1770600000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create returns table
    await queryRunner.query(`
      CREATE TABLE "returns" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "sale_id" uuid NOT NULL,
        "customer_id" uuid,
        "created_by" uuid NOT NULL,
        "type" varchar(50) NOT NULL,
        "refund_amount" decimal(10,2) NOT NULL,
        "refund_method" varchar(50) NOT NULL DEFAULT 'cash',
        "status" varchar(50) NOT NULL DEFAULT 'pending',
        "reason" text,
        "notes" text,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_returns" PRIMARY KEY ("id"),
        CONSTRAINT "FK_returns_sale" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_returns_customer" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_returns_creator" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Create return_items table
    await queryRunner.query(`
      CREATE TABLE "return_items" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "return_id" uuid NOT NULL,
        "sale_item_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "variant_id" uuid,
        "quantity" integer NOT NULL,
        "unit_price" decimal(10,2) NOT NULL,
        "refund_amount" decimal(10,2) NOT NULL,
        "exchange_product_id" uuid,
        "exchange_variant_id" uuid,
        "exchange_quantity" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_return_items" PRIMARY KEY ("id"),
        CONSTRAINT "FK_return_items_return" FOREIGN KEY ("return_id") REFERENCES "returns"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_return_items_sale_item" FOREIGN KEY ("sale_item_id") REFERENCES "sale_items"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_return_items_product" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_return_items_variant" FOREIGN KEY ("variant_id") REFERENCES "product_variants"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_return_items_exchange_product" FOREIGN KEY ("exchange_product_id") REFERENCES "products"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_return_items_exchange_variant" FOREIGN KEY ("exchange_variant_id") REFERENCES "product_variants"("id") ON DELETE SET NULL
      )
    `);

    // Create indexes
    await queryRunner.query(`
      CREATE INDEX "IDX_returns_sale_id" ON "returns"("sale_id")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_returns_customer_id" ON "returns"("customer_id")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_returns_status" ON "returns"("status")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_return_items_return_id" ON "return_items"("return_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_return_items_return_id"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_returns_status"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_returns_customer_id"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_returns_sale_id"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "return_items"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "returns"`);
  }
}
