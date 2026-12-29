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

@Entity("auth_challenges")
export class AuthChallenge {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Index()
    @Column({
        name: "user_id",
        type: "uuid",
    })
    userId!: string;

    @ManyToOne(() => User, {
        nullable: false,
        onDelete: "CASCADE",
    })
    @JoinColumn({ name: "user_id" })
    user!: User;

    @Column({
        name: "otp_hash",
        type: "varchar",
        length: 255,
        select: false,
    })
    otpHash!: string;

    @Column({
        name: "expires_at",
        type: "timestamptz",
    })
    expiresAt!: Date;

    @Column({
        type: "integer",
        default: 0,
    })
    attempts!: number;

    @Column({
        name: "resend_count",
        type: "integer",
        default: 0,
    })
    resendCount!: number;

    @Column({
        name: "consumed_at",
        type: "timestamptz",
        nullable: true,
    })
    consumedAt!: Date | null;

    @Column({
        name: "last_sent_at",
        type: "timestamptz",
    })
    lastSentAt!: Date;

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