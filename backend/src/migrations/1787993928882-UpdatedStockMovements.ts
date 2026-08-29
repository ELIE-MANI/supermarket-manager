import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatedStockMovements1787993928882 implements MigrationInterface {
    name = 'UpdatedStockMovements1787993928882'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "stock_movements" RENAME COLUMN "reason" TO "notes"`);
        await queryRunner.query(`ALTER TYPE "public"."stock_movements_type_enum" RENAME TO "stock_movements_type_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."stock_movements_type_enum" AS ENUM('PURCHASE', 'SALE', 'ADJUSTMENT_IN', 'ADJUSTMENT_OUT')`);
        await queryRunner.query(`ALTER TABLE "stock_movements" ALTER COLUMN "type" TYPE "public"."stock_movements_type_enum" USING "type"::"text"::"public"."stock_movements_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."stock_movements_type_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."stock_movements_type_enum_old" AS ENUM('PURCHASE', 'SALE', 'ADJUSTMENT')`);
        await queryRunner.query(`ALTER TABLE "stock_movements" ALTER COLUMN "type" TYPE "public"."stock_movements_type_enum_old" USING "type"::"text"::"public"."stock_movements_type_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."stock_movements_type_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."stock_movements_type_enum_old" RENAME TO "stock_movements_type_enum"`);
        await queryRunner.query(`ALTER TABLE "stock_movements" RENAME COLUMN "notes" TO "reason"`);
    }

}
