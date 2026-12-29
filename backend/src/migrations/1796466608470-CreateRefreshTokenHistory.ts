import {
    MigrationInterface,
    QueryRunner,
} from "typeorm";

export class CreateRefreshTokenHistory1796466608470
    implements MigrationInterface
{
    name = "CreateRefreshTokenHistory1796466608470";

    public async up(
        queryRunner: QueryRunner
    ): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "auth_refresh_token_history" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "session_id" uuid NOT NULL,
                "token_hash" character varying(255) NOT NULL,
                "rotated_at" TIMESTAMP WITH TIME ZONE
                    NOT NULL DEFAULT now(),

                CONSTRAINT "UQ_cb92d731578286673bd76bba9c2"
                    UNIQUE ("token_hash"),

                CONSTRAINT "PK_9699232b2ef6898f9dedc32df7e"
                    PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_8b1ea654a9bc6d5eaa21f839eb"
            ON "auth_refresh_token_history" ("session_id")
        `);

        await queryRunner.query(`
            ALTER TABLE "auth_refresh_token_history"
            ADD CONSTRAINT "FK_8b1ea654a9bc6d5eaa21f839eba"
            FOREIGN KEY ("session_id")
            REFERENCES "auth_sessions"("id")
            ON DELETE CASCADE
            ON UPDATE NO ACTION
        `);
    }

    public async down(
        queryRunner: QueryRunner
    ): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "auth_refresh_token_history"
            DROP CONSTRAINT "FK_8b1ea654a9bc6d5eaa21f839eba"
        `);

        await queryRunner.query(`
            DROP INDEX "public"."IDX_8b1ea654a9bc6d5eaa21f839eb"
        `);

        await queryRunner.query(`
            DROP TABLE "auth_refresh_token_history"
        `);
    }
}