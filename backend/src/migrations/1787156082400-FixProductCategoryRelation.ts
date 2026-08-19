import { MigrationInterface, QueryRunner } from "typeorm";

export class FixProductCategoryRelation1787156082400 implements MigrationInterface {
    name = 'FixProductCategoryRelation1787156082400'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "categoryId"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ADD "categoryId" uuid NOT NULL`);
    }

}
