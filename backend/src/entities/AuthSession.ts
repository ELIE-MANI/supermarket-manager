import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";

import { User } from "./User";

@Entity("auth_sessions")
export class AuthSession {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Index()
    @Column({ name: "user_id", type: "uuid" })
    userId!: string;

    @ManyToOne(() => User, {
        nullable: false,
        onDelete: "CASCADE",
    })
    @JoinColumn({ name: "user_id" })
    user!: User;

    @Column({
        name: "refresh_token_hash",
        type: "varchar",
        length: 255,
        unique: true,
        select: false,
    })
    refreshTokenHash!: string;

    @Column({
        name: "expires_at",
        type: "timestamptz",
    })
    expiresAt!: Date;

    @Column({
        name: "last_activity_at",
        type: "timestamptz",
        default: () => "CURRENT_TIMESTAMP",
    })
    lastActivityAt!: Date;

    @Column({
        name: "revoked_at",
        type: "timestamptz",
        nullable: true,
    })
    revokedAt!: Date | null;

    @Column({
        name: "user_agent",
        type: "text",
        nullable: true,
    })
    userAgent!: string | null;

    @CreateDateColumn({
        name: "created_at",
        type: "timestamptz",
    })
    createdAt!: Date;

    @UpdateDateColumn({
        name: "updated_at",
        type: "timestamptz",
    })
    updatedAt!: Date;
}