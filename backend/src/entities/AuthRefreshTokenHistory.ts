import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from "typeorm";

import { AuthSession } from "./AuthSession";

@Entity("auth_refresh_token_history")
export class AuthRefreshTokenHistory {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Index()
    @Column({
        name: "session_id",
        type: "uuid",
    })
    sessionId!: string;

    @ManyToOne(() => AuthSession, {
        nullable: false,
        onDelete: "CASCADE",
    })
    @JoinColumn({
        name: "session_id",
    })
    session!: AuthSession;

    @Column({
        name: "token_hash",
        type: "varchar",
        length: 255,
        unique: true,
        select: false,
    })
    tokenHash!: string;

    @CreateDateColumn({
        name: "rotated_at",
        type: "timestamptz",
    })
    rotatedAt!: Date;
}