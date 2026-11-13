
import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateSaaSFoundation1794562428915
    implements MigrationInterface
{
    name = "CreateSaaSFoundation1794562428915";

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Create users.
        await queryRunner.query(`
            CREATE TABLE "users" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" varchar(150) NOT NULL,
                "email" varchar(255) NOT NULL,
                "password_hash" varchar(255) NOT NULL,
                "isActive" boolean NOT NULL DEFAULT true,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3"
                    UNIQUE ("email"),
                CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433"
                    PRIMARY KEY ("id")
            )
        `);

        // 2. Create business enums.
        await queryRunner.query(`
            CREATE TYPE "public"."businesses_businesstype_enum"
            AS ENUM ('GENERAL_RETAIL', 'PHARMACY')
        `);

        await queryRunner.query(`
            CREATE TYPE "public"."businesses_status_enum"
            AS ENUM ('ACTIVE', 'SUSPENDED')
        `);

        // 3. Create businesses.
        await queryRunner.query(`
            CREATE TABLE "businesses" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" varchar(150) NOT NULL,
                "businessType" "public"."businesses_businesstype_enum"
                    NOT NULL DEFAULT 'GENERAL_RETAIL',
                "status" "public"."businesses_status_enum"
                    NOT NULL DEFAULT 'ACTIVE',
                "currency" varchar(3) NOT NULL DEFAULT 'RWF',
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_bc1bf63498dd2368ce3dc8686e8"
                    PRIMARY KEY ("id")
            )
        `);

        // 4. Create membership role enum.
        await queryRunner.query(`
            CREATE TYPE "public"."business_memberships_role_enum"
            AS ENUM ('OWNER', 'MANAGER', 'CASHIER')
        `);

        // 5. Create memberships.
        await queryRunner.query(`
            CREATE TABLE "business_memberships" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "business_id" uuid NOT NULL,
                "role" "public"."business_memberships_role_enum"
                    NOT NULL,
                "isActive" boolean NOT NULL DEFAULT true,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_175d328b8efceccea96a421d8f5"
                    PRIMARY KEY ("id")
            )
        `);

        // 6. One membership per user per business.
        await queryRunner.query(`
            CREATE UNIQUE INDEX
                "UQ_business_membership_user_business"
            ON "business_memberships" ("user_id", "business_id")
        `);

        // 7. Add foreign keys.
        await queryRunner.query(`
            ALTER TABLE "business_memberships"
            ADD CONSTRAINT "FK_084ba14a564f50700a6bba294c4"
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE CASCADE
        `);

        await queryRunner.query(`
            ALTER TABLE "business_memberships"
            ADD CONSTRAINT "FK_4e40cad67e52269e5d14db61a74"
            FOREIGN KEY ("business_id")
            REFERENCES "businesses"("id")
            ON DELETE CASCADE
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Reverse in dependency order.
        await queryRunner.query(`
            DROP TABLE "business_memberships"
        `);

        await queryRunner.query(`
            DROP TYPE "public"."business_memberships_role_enum"
        `);

        await queryRunner.query(`
            DROP TABLE "businesses"
        `);

        await queryRunner.query(`
            DROP TYPE "public"."businesses_status_enum"
        `);

        await queryRunner.query(`
            DROP TYPE "public"."businesses_businesstype_enum"
        `);

        await queryRunner.query(`
            DROP TABLE "users"
        `);
    }
}
