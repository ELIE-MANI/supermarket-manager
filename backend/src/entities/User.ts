
import {
    Column,
    CreateDateColumn,
    Entity,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";

import { BusinessMembership } from "./BusinessMembership";

@Entity("users")
export class User {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "varchar", length: 150 })
    name!: string;

    @Column({
        type: "varchar",
        length: 255,
        unique: true,
    })
    email!: string;

    @Column({
        name: "password_hash",
        type: "varchar",
        length: 255,
        select: false,
    })
    passwordHash!: string;

    @Column({ type: "boolean", default: true })
    isActive!: boolean;

    @OneToMany(
        () => BusinessMembership,
        (membership) => membership.user
    )
    memberships!: BusinessMembership[];

    @CreateDateColumn({ name: "created_at" })
    createdAt!: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt!: Date;
}
