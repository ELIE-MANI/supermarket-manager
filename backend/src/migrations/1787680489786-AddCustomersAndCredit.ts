import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCustomersAndCredit1787680489786 implements MigrationInterface {
    name = 'AddCustomersAndCredit1787680489786'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "customers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(150) NOT NULL, "phone" character varying(30), "notes" text, "isActive" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_133ec679a801fab5e070f73d3ea" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."customer_payments_paymentmethod_enum" AS ENUM('CASH', 'MTN_MOMO')`);
        await queryRunner.query(`CREATE TABLE "customer_payments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "amount" numeric(12,2) NOT NULL, "paymentMethod" "public"."customer_payments_paymentmethod_enum" NOT NULL, "paymentDate" TIMESTAMP NOT NULL DEFAULT now(), "notes" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "customer_id" uuid NOT NULL, CONSTRAINT "PK_49f9fc4bd44d957db20148928d1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "sales" ADD "customer_id" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "sales" ADD CONSTRAINT "FK_c51005b2b06cec7aa17462c54f5" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "customer_payments" ADD CONSTRAINT "FK_dcd8ce2a4a8587ee8a1d6985e8b" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "customer_payments" DROP CONSTRAINT "FK_dcd8ce2a4a8587ee8a1d6985e8b"`);
        await queryRunner.query(`ALTER TABLE "sales" DROP CONSTRAINT "FK_c51005b2b06cec7aa17462c54f5"`);
        await queryRunner.query(`ALTER TABLE "sales" DROP COLUMN "customer_id"`);
        await queryRunner.query(`DROP TABLE "customer_payments"`);
        await queryRunner.query(`DROP TYPE "public"."customer_payments_paymentmethod_enum"`);
        await queryRunner.query(`DROP TABLE "customers"`);
    }

}
