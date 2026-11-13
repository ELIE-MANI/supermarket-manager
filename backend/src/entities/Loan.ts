import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";
import { JoinColumn, ManyToOne } from "typeorm";
import { Business } from "./Business";

export enum LoanStatus {
    ACTIVE = "ACTIVE",
    PAID = "PAID",
}

export enum LoanReceivingMethod {
    CASH = "CASH",
    MTN_MOMO = "MTN_MOMO",
}

@Entity("loans")
export class Loan {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "varchar", length: 150 })
    lender!: string;

    @Column({
        type: "numeric",
        precision: 12,
        scale: 2,
    })
    amount!: string;

    @Column({
        type: "numeric",
        precision: 12,
        scale: 2,
        default: 0,
    })
    totalPaid!: string;

    @Column({
    type: "enum",
    enum: LoanReceivingMethod,
    })
    paymentMethod!: LoanReceivingMethod;
    
    @Column({
        type: "date",
        nullable: true,
    })
    dueDate!: string | null;

    @Column({
        type: "enum",
        enum: LoanStatus,
        default: LoanStatus.ACTIVE,
    })
    status!: LoanStatus;

    @Column({
        type: "timestamp",
        default: () => "CURRENT_TIMESTAMP",
    })
    loanDate!: Date;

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

    @UpdateDateColumn({
        name: "updated_at",
    })
    updatedAt!: Date;
}