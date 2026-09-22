import { MigrationInterface, QueryRunner } from "typeorm";

export class AddLoanReceivingMethod1790063808752
    implements MigrationInterface
{
    name = "AddLoanReceivingMethod1790063808752";

    public async up(
        queryRunner: QueryRunner
    ): Promise<void> {
        await queryRunner.query(
            `CREATE TYPE "public"."loans_paymentmethod_enum" AS ENUM('CASH', 'MTN_MOMO')`
        );

        await queryRunner.query(
            `ALTER TABLE "loans" ADD "paymentMethod" "public"."loans_paymentmethod_enum"`
        );
    }

    public async down(
        queryRunner: QueryRunner
    ): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "loans" DROP COLUMN "paymentMethod"`
        );

        await queryRunner.query(
            `DROP TYPE "public"."loans_paymentmethod_enum"`
        );
    }
}