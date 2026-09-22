import { MigrationInterface, QueryRunner } from "typeorm";

export class FixLoanPaymentRelation1789490155066 implements MigrationInterface {
    name = 'FixLoanPaymentRelation1789490155066'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "loan_payments" DROP COLUMN "loanId"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "loan_payments" ADD "loanId" uuid NOT NULL`);
    }

}
