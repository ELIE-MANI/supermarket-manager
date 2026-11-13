import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from "typeorm";

import { Customer } from "./Customer";
import { Business } from "./Business";

export enum SalePaymentMethod {
    CASH = "CASH",
    MTN_MOMO = "MTN_MOMO",
    CREDIT = "CREDIT",
}

@Entity("sales")
export class Sale {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({
        type: "numeric",
        precision: 12,
        scale: 2,
    })
    totalAmount!: string;

    @Column({
        type: "enum",
        enum: SalePaymentMethod,
    })
    paymentMethod!: SalePaymentMethod;

    @ManyToOne(() => Customer, {
        nullable: true,
    })
    @JoinColumn({ name: "customer_id" })
    customer!: Customer | null;

    @Column({
        type: "timestamp",
        default: () => "CURRENT_TIMESTAMP",
    })
    saleDate!: Date;

    @Column({
        type: "text",
        nullable: true,
    })
    notes!: string | null;


    @Column({ name: "businessId", type: "uuid" })
    businessId!: string;

    @ManyToOne(() => Business, {
        nullable: false,
        onDelete: "RESTRICT",
    })
    @JoinColumn({ name: "businessId" })
    business!: Business;


    @CreateDateColumn({
        name: "created_at",
    })
    createdAt!: Date;
}