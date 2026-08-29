import { MigrationInterface, QueryRunner } from "typeorm";

export class AddProductBuyingPrice1787991713561 implements MigrationInterface {
    name = 'AddProductBuyingPrice1787991713561'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ADD "buyingPrice" numeric(12,2) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "products" ADD "categoryId" uuid NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "categoryId"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "buyingPrice"`);
    }

}
