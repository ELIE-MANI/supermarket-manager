
import {
    Column,
    CreateDateColumn,
    Entity,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";

import { BusinessMembership } from "./BusinessMembership";

export enum BusinessType {
    GENERAL_RETAIL = "GENERAL_RETAIL",
    PHARMACY = "PHARMACY",
}

export enum BusinessStatus {
    ACTIVE = "ACTIVE",
    SUSPENDED = "SUSPENDED",
}

@Entity("businesses")
export class Business {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "varchar", length: 150 })
    name!: string;

    @Column({
        type: "enum",
        enum: BusinessType,
        default: BusinessType.GENERAL_RETAIL,
    })
    businessType!: BusinessType;

    @Column({
        type: "enum",
        enum: BusinessStatus,
        default: BusinessStatus.ACTIVE,
    })
    status!: BusinessStatus;

    @Column({
        type: "varchar",
        length: 3,
        default: "RWF",
    })
    currency!: string;

    @OneToMany(
        () => BusinessMembership,
        (membership) => membership.business
    )
    memberships!: BusinessMembership[];

    @CreateDateColumn({ name: "created_at" })
    createdAt!: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt!: Date;
}
