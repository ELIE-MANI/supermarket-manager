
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

import { Business } from "./Business";
import { User } from "./User";

export enum BusinessRole {
    OWNER = "OWNER",
    MANAGER = "MANAGER",
    CASHIER = "CASHIER",
}

@Entity("business_memberships")
@Index("UQ_business_membership_user_business", ["userId", "businessId"], {
    unique: true,
})
export class BusinessMembership {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ name: "user_id", type: "uuid" })
    userId!: string;

    @Column({ name: "business_id", type: "uuid" })
    businessId!: string;

    @ManyToOne(() => User, (user) => user.memberships, {
        nullable: false,
        onDelete: "CASCADE",
    })
    @JoinColumn({ name: "user_id" })
    user!: User;

    @ManyToOne(() => Business, (business) => business.memberships, {
        nullable: false,
        onDelete: "CASCADE",
    })
    @JoinColumn({ name: "business_id" })
    business!: Business;

    @Column({
        type: "enum",
        enum: BusinessRole,
    })
    role!: BusinessRole;

    @Column({ type: "boolean", default: true })
    isActive!: boolean;

    @CreateDateColumn({ name: "created_at" })
    createdAt!: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt!: Date;
}
