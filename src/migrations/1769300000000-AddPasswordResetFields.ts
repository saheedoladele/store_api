import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddPasswordResetFields1769300000000 implements MigrationInterface {
  name = "AddPasswordResetFields1769300000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      "users",
      new TableColumn({
        name: "reset_password_token",
        type: "varchar",
        length: "255",
        isNullable: true,
      })
    );

    await queryRunner.addColumn(
      "users",
      new TableColumn({
        name: "reset_password_expires",
        type: "timestamp",
        isNullable: true,
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn("users", "reset_password_expires");
    await queryRunner.dropColumn("users", "reset_password_token");
  }
}
