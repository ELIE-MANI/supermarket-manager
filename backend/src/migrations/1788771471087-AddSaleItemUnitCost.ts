import {
    MigrationInterface,
    QueryRunner,
    TableColumn,
} from "typeorm";

export class AddSaleItemUnitCost1788771471087
    implements MigrationInterface
{
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Step 1: Add the column temporarily as nullable
        await queryRunner.addColumn(
            "sale_items",
            new TableColumn({
                name: "unitCost",
                type: "numeric",
                precision: 12,
                scale: 2,
                isNullable: true,
            })
        );

        // Step 2: Fill unitCost for existing sales
        await queryRunner.query(`
            UPDATE sale_items si
            SET "unitCost" = p."buyingPrice"
            FROM products p
            WHERE si."product_id" = p.id
              AND si."unitCost" IS NULL
        `);

        // Step 3: Make sure no NULL values remain
        const nullValues = await queryRunner.query(`
            SELECT COUNT(*)::int AS count
            FROM sale_items
            WHERE "unitCost" IS NULL
        `);

        if (nullValues[0].count > 0) {
            throw new Error(
                "Could not populate unitCost for all existing sale items"
            );
        }

        // Step 4: Change the column to NOT NULL
        await queryRunner.changeColumn(
            "sale_items",
            "unitCost",
            new TableColumn({
                name: "unitCost",
                type: "numeric",
                precision: 12,
                scale: 2,
                isNullable: false,
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn(
            "sale_items",
            "unitCost"
        );
    }
}