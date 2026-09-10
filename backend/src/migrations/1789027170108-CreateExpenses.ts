import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateExpenses1789027170108 implements MigrationInterface {
    name = 'CreateExpenses1789027170108'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."expenses_paymentmethod_enum" AS ENUM('CASH', 'MTN_MOMO')`);
        await queryRunner.query(`CREATE TABLE "expenses" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "category" character varying(100) NOT NULL, "amount" numeric(12,2) NOT NULL, "paymentMethod" "public"."expenses_paymentmethod_enum" NOT NULL, "expenseDate" TIMESTAMP NOT NULL DEFAULT now(), "notes" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_94c3ceb17e3140abc9282c20610" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "expenses"`);
        await queryRunner.query(`DROP TYPE "public"."expenses_paymentmethod_enum"`);
    }

}
