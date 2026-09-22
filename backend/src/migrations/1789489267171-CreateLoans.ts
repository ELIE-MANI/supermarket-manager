import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateLoans1789489267171 implements MigrationInterface {
    name = "CreateLoans1789489267171";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TYPE "public"."loans_status_enum" AS ENUM('ACTIVE', 'PAID')`
        );

        await queryRunner.query(
            `CREATE TABLE "loans" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "lender" character varying(150) NOT NULL,
                "amount" numeric(12,2) NOT NULL,
                "totalPaid" numeric(12,2) NOT NULL DEFAULT '0',
                "dueDate" date,
                "status" "public"."loans_status_enum" NOT NULL DEFAULT 'ACTIVE',
                "loanDate" TIMESTAMP NOT NULL DEFAULT now(),
                "notes" text,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_5c6942c1e13e4de135c5203ee61"
                PRIMARY KEY ("id")
            )`
        );

        await queryRunner.query(
            `CREATE TYPE "public"."loan_payments_paymentmethod_enum" AS ENUM('CASH', 'MTN_MOMO')`
        );

        await queryRunner.query(
            `CREATE TABLE "loan_payments" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "amount" numeric(12,2) NOT NULL,
                "paymentMethod" "public"."loan_payments_paymentmethod_enum" NOT NULL,
                "paymentDate" TIMESTAMP NOT NULL DEFAULT now(),
                "notes" text,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "loan_id" uuid NOT NULL,
                CONSTRAINT "PK_db75e38243b5f2cb9e728da4d0f"
                PRIMARY KEY ("id")
            )`
        );

        await queryRunner.query(
            `ALTER TABLE "loan_payments"
            ADD CONSTRAINT "FK_6584bab09ac53bd8d00d74a58cd"
            FOREIGN KEY ("loan_id")
            REFERENCES "loans"("id")
            ON DELETE CASCADE
            ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "loan_payments"
            DROP CONSTRAINT "FK_6584bab09ac53bd8d00d74a58cd"`
        );

        await queryRunner.query(
            `DROP TABLE "loan_payments"`
        );

        await queryRunner.query(
            `DROP TYPE "public"."loan_payments_paymentmethod_enum"`
        );

        await queryRunner.query(
            `DROP TABLE "loans"`
        );

        await queryRunner.query(
            `DROP TYPE "public"."loans_status_enum"`
        );
    }
}