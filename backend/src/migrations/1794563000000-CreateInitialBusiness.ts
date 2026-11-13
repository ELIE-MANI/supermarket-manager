
import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateInitialBusiness1794563000000
    implements MigrationInterface
{
    name = "CreateInitialBusiness1794563000000";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            INSERT INTO "businesses" (
                "id",
                "name",
                "businessType",
                "status",
                "currency"
            )
            VALUES (
                'c5fdbdb2-84e8-4f31-a3c5-8469f7444a10',
                'My Supermarket',
                'GENERAL_RETAIL',
                'ACTIVE',
                'RWF'
            )
            ON CONFLICT ("id") DO NOTHING
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DELETE FROM "businesses"
            WHERE "id" = 'c5fdbdb2-84e8-4f31-a3c5-8469f7444a10'
        `);
    }
}
