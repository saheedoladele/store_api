import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateActivityLogsTables1770485908062 implements MigrationInterface {
    name = 'CreateActivityLogsTables1770485908062'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "activity_logs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "user_id" uuid NOT NULL, "action" character varying(100) NOT NULL, "entity_type" character varying(50) NOT NULL, "entity_id" uuid, "description" text, "metadata" jsonb, "severity" character varying(50) NOT NULL DEFAULT 'info', "ip_address" character varying(45), "user_agent" character varying(500), "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_f25287b6140c5ba18d38776a796" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_03a3ddbf791018859ce1ec18ba" ON "activity_logs" ("action", "created_at") `);
        await queryRunner.query(`CREATE INDEX "IDX_22a8ceffff1ef5bcfdecfe25d3" ON "activity_logs" ("user_id", "created_at") `);
        await queryRunner.query(`CREATE INDEX "IDX_7115e4f1e1d2105335d9b9a6a3" ON "activity_logs" ("tenant_id", "created_at") `);
        await queryRunner.query(`ALTER TABLE "activity_logs" ADD CONSTRAINT "FK_8a31d59aa71dfdbfa616615863f" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "activity_logs" ADD CONSTRAINT "FK_d54f841fa5478e4734590d44036" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "activity_logs" DROP CONSTRAINT "FK_d54f841fa5478e4734590d44036"`);
        await queryRunner.query(`ALTER TABLE "activity_logs" DROP CONSTRAINT "FK_8a31d59aa71dfdbfa616615863f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_7115e4f1e1d2105335d9b9a6a3"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_22a8ceffff1ef5bcfdecfe25d3"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_03a3ddbf791018859ce1ec18ba"`);
        await queryRunner.query(`DROP TABLE "activity_logs"`);
    }

}
