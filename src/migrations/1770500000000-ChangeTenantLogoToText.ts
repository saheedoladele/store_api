import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeTenantLogoToText1770500000000 implements MigrationInterface {
  name = "ChangeTenantLogoToText1770500000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Change logo column from varchar(500) to text to support base64 images
    await queryRunner.query(`
      ALTER TABLE "tenants" 
      ALTER COLUMN "logo" TYPE text
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert back to varchar(500)
    await queryRunner.query(`
      ALTER TABLE "tenants" 
      ALTER COLUMN "logo" TYPE character varying(500)
    `);
  }
}
