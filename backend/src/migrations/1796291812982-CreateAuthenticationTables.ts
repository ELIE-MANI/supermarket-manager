import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateAuthenticationTables1796291812982
    implements MigrationInterface
{
    name = "CreateAuthenticationTables1796291812982";

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create authentication sessions
        await queryRunner.query(`
            CREATE TABLE "auth_sessions" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "refresh_token_hash" character varying(255) NOT NULL,
                "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL,
                "last_activity_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "revoked_at" TIMESTAMP WITH TIME ZONE,
                "user_agent" text,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),

                CONSTRAINT "UQ_8ae45196f82be4540770b41ac50"
                    UNIQUE ("refresh_token_hash"),

                CONSTRAINT "PK_641507381f32580e8479efc36cd"
                    PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_50ccaa6440288a06f0ba693ccc"
            ON "auth_sessions" ("user_id")
        `);

        // Create authentication challenges
        await queryRunner.query(`
            CREATE TABLE "auth_challenges" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "otp_hash" character varying(255) NOT NULL,
                "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL,
                "attempts" integer NOT NULL DEFAULT 0,
                "resend_count" integer NOT NULL DEFAULT 0,
                "consumed_at" TIMESTAMP WITH TIME ZONE,
                "last_sent_at" TIMESTAMP WITH TIME ZONE NOT NULL,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),

                CONSTRAINT "PK_6993bc9c45bbf5948e4118de560"
                    PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_ce2bfa62e2ffd702457bc39b7e"
            ON "auth_challenges" ("user_id")
        `);

        // Authentication session relationship
        await queryRunner.query(`
            ALTER TABLE "auth_sessions"
            ADD CONSTRAINT "FK_50ccaa6440288a06f0ba693ccc6"
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE CASCADE
            ON UPDATE NO ACTION
        `);

        // Authentication challenge relationship
        await queryRunner.query(`
            ALTER TABLE "auth_challenges"
            ADD CONSTRAINT "FK_ce2bfa62e2ffd702457bc39b7eb"
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE CASCADE
            ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "auth_challenges"
            DROP CONSTRAINT "FK_ce2bfa62e2ffd702457bc39b7eb"
        `);

        await queryRunner.query(`
            ALTER TABLE "auth_sessions"
            DROP CONSTRAINT "FK_50ccaa6440288a06f0ba693ccc6"
        `);

        await queryRunner.query(`
            DROP INDEX "public"."IDX_ce2bfa62e2ffd702457bc39b7e"
        `);

        await queryRunner.query(`
            DROP TABLE "auth_challenges"
        `);

        await queryRunner.query(`
            DROP INDEX "public"."IDX_50ccaa6440288a06f0ba693ccc"
        `);

        await queryRunner.query(`
            DROP TABLE "auth_sessions"
        `);
    }
}