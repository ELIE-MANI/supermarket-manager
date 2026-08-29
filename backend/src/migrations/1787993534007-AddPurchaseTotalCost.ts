import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPurchaseTotalCost1787993534007 implements MigrationInterface {
    name = 'AddPurchaseTotalCost1787993534007'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "purchase_items" ADD "totalCost" numeric(12,2) NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "purchase_items" DROP COLUMN "totalCost"`);
    }

}
