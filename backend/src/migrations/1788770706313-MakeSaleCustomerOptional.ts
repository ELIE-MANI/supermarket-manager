import { MigrationInterface, QueryRunner } from "typeorm";

export class MakeSaleCustomerOptional1788770706313 implements MigrationInterface {
    name = 'MakeSaleCustomerOptional1788770706313'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sales" DROP CONSTRAINT "FK_c51005b2b06cec7aa17462c54f5"`);
        await queryRunner.query(`ALTER TYPE "public"."sales_paymentmethod_enum" RENAME TO "sales_paymentmethod_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."sales_paymentmethod_enum" AS ENUM('CASH', 'MTN_MOMO', 'CREDIT')`);
        await queryRunner.query(`ALTER TABLE "sales" ALTER COLUMN "paymentMethod" TYPE "public"."sales_paymentmethod_enum" USING "paymentMethod"::"text"::"public"."sales_paymentmethod_enum"`);
        await queryRunner.query(`DROP TYPE "public"."sales_paymentmethod_enum_old"`);
        await queryRunner.query(`ALTER TABLE "sales" ALTER COLUMN "customer_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "sales" ADD CONSTRAINT "FK_c51005b2b06cec7aa17462c54f5" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sales" DROP CONSTRAINT "FK_c51005b2b06cec7aa17462c54f5"`);
        await queryRunner.query(`ALTER TABLE "sales" ALTER COLUMN "customer_id" SET NOT NULL`);
        await queryRunner.query(`CREATE TYPE "public"."sales_paymentmethod_enum_old" AS ENUM(' CASH', 'MTN_MOMO', 'CREDIT')`);
        await queryRunner.query(`ALTER TABLE "sales" ALTER COLUMN "paymentMethod" TYPE "public"."sales_paymentmethod_enum_old" USING "paymentMethod"::"text"::"public"."sales_paymentmethod_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."sales_paymentmethod_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."sales_paymentmethod_enum_old" RENAME TO "sales_paymentmethod_enum"`);
        await queryRunner.query(`ALTER TABLE "sales" ADD CONSTRAINT "FK_c51005b2b06cec7aa17462c54f5" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
