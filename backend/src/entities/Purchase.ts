import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { JoinColumn, ManyToOne } from "typeorm";
import { Business } from "./Business";

export enum PaymentMethod{
    CASH = "CASH",
    MTN_MOMO = "MTN_MOMO",
}

@Entity("purchases")
export class Purchase {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({type:"numeric", precision: 12, scale: 2})
    totalAmount!: string;

    @Column({type:"enum", enum: PaymentMethod,})
    paymentMethod!: PaymentMethod;

    @Column({type:"timestamp", default: () => "CURRENT_TIMESTAMP"})
    purchaseDate!: Date;

    @Column({type:"text", nullable:true})
    notes!: string | null;


    @Column({ name: "businessId", type: "uuid" })
    businessId!: string;

    @ManyToOne(() => Business, {
        nullable: false,
        onDelete: "RESTRICT",
    })
    @JoinColumn({ name: "businessId" })
    business!: Business;


    @CreateDateColumn({name:"created_at"})
    createdAt!: Date;
}