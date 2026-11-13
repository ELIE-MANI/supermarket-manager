
import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveDuplicateProductCategoryId1794557645591
    implements MigrationInterface
{
    name = "RemoveDuplicateProductCategoryId1794557645591";

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Stop if the duplicate column contains different category IDs.
        const result = await queryRunner.query(`
            SELECT COUNT(*)::integer AS mismatch_count
            FROM "products"
            WHERE "categoryId" IS DISTINCT FROM "category_id"
        `);

        if (Number(result[0].mismatch_count) > 0) {
            throw new Error(
                "Migration stopped: product category columns contain different values."
            );
        }

        // The actual category relationship remains in category_id.
        await queryRunner.query(`
            ALTER TABLE "products"
            DROP COLUMN "categoryId"
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Restore the old column as nullable first.
        await queryRunner.query(`
            ALTER TABLE "products"
            ADD COLUMN "categoryId" uuid
        `);

        // Reconstruct the previous values from the real relationship.
        await queryRunner.query(`
            UPDATE "products"
            SET "categoryId" = "category_id"
        `);

        await queryRunner.query(`
            ALTER TABLE "products"
            ALTER COLUMN "categoryId" SET NOT NULL
        `);
    }
}
