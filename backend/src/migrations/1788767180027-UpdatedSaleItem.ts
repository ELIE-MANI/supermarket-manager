import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatedSaleItem1788767180027 implements MigrationInterface {
    name = 'UpdatedSaleItem1788767180027'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sale_items" RENAME COLUMN "unitCost" TO "totalPrice"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sale_items" RENAME COLUMN "totalPrice" TO "unitCost"`);
    }

}
