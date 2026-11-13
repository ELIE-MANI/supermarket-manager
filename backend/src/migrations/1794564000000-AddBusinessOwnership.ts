
import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBusinessOwnership1794564000000
    implements MigrationInterface
{
    name = "AddBusinessOwnership1794564000000";

    private readonly businessId =
        "c5fdbdb2-84e8-4f31-a3c5-8469f7444a10";

    private readonly tables = [
        "categories",
        "products",
        "purchases",
        "sales",
        "customers",
        "expenses",
        "loans",
    ];

    public async up(queryRunner: QueryRunner): Promise<void> {
        const business = await queryRunner.query(
            `SELECT id FROM "businesses" WHERE id = $1`,
            [this.businessId]
        );

        if (business.length !== 1) {
            throw new Error(
                "Business #1 does not exist. Run CreateInitialBusiness first."
            );
        }

        for (const table of this.tables) {
            // Add the column without affecting existing rows.
            await queryRunner.query(`
                ALTER TABLE "${table}"
                ADD COLUMN "businessId" uuid
            `);

            // Assign all existing records to Business #1.
            await queryRunner.query(
                `UPDATE "${table}"
                 SET "businessId" = $1
                 WHERE "businessId" IS NULL`,
                [this.businessId]
            );

            // All future records must belong to a business.
            await queryRunner.query(`
                ALTER TABLE "${table}"
                ALTER COLUMN "businessId" SET NOT NULL
            `);

            // Enforce the relationship at database level.
            await queryRunner.query(`
                ALTER TABLE "${table}"
                ADD CONSTRAINT "FK_${table}_business"
                FOREIGN KEY ("businessId")
                REFERENCES "businesses"("id")
                ON DELETE RESTRICT
            `);

            // Support tenant-scoped queries.
            await queryRunner.query(`
                CREATE INDEX "IDX_${table}_business"
                ON "${table}" ("businessId")
            `);
        }

        // Replace global category-name uniqueness.
        await queryRunner.query(`
            ALTER TABLE "categories"
            DROP CONSTRAINT "UQ_8b0be371d28245da6e4f4b61878"
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "UQ_categories_business_name"
            ON "categories" ("businessId", "name")
        `);

        // Replace global SKU uniqueness.
        await queryRunner.query(`
            ALTER TABLE "products"
            DROP CONSTRAINT "UQ_c44ac33a05b144dd0d9ddcf9327"
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "UQ_products_business_sku"
            ON "products" ("businessId", "sku")
        `);

        // Replace global barcode uniqueness.
        await queryRunner.query(`
            ALTER TABLE "products"
            DROP CONSTRAINT "UQ_adfc522baf9d9b19cd7d9461b7e"
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "UQ_products_business_barcode"
            ON "products" ("businessId", "barcode")
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Reverting to global uniqueness is only possible
        // when no cross-business duplicates exist.
        await queryRunner.query(`
            ALTER TABLE "categories"
            ADD CONSTRAINT "UQ_8b0be371d28245da6e4f4b61878"
            UNIQUE ("name")
        `);

        await queryRunner.query(`
            ALTER TABLE "products"
            ADD CONSTRAINT "UQ_c44ac33a05b144dd0d9ddcf9327"
            UNIQUE ("sku")
        `);

        await queryRunner.query(`
            ALTER TABLE "products"
            ADD CONSTRAINT "UQ_adfc522baf9d9b19cd7d9461b7e"
            UNIQUE ("barcode")
        `);

        await queryRunner.query(`
            DROP INDEX "UQ_categories_business_name"
        `);

        await queryRunner.query(`
            DROP INDEX "UQ_products_business_sku"
        `);

        await queryRunner.query(`
            DROP INDEX "UQ_products_business_barcode"
        `);

        for (const table of [...this.tables].reverse()) {
            await queryRunner.query(`
                ALTER TABLE "${table}"
                DROP CONSTRAINT "FK_${table}_business"
            `);

            await queryRunner.query(`
                DROP INDEX "IDX_${table}_business"
            `);

            await queryRunner.query(`
                ALTER TABLE "${table}"
                DROP COLUMN "businessId"
            `);
        }
    }
}
