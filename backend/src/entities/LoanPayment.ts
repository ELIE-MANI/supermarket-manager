import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from "typeorm";

import { Loan } from "./Loan";

export enum LoanPaymentMethod {
    CASH = "CASH",
    MTN_MOMO = "MTN_MOMO",
}

@Entity("loan_payments")
export class LoanPayment {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => Loan, {
        nullable: false,
        onDelete: "CASCADE",
    })
    @JoinColumn({
        name: "loan_id",
    })
    loan!: Loan;

      @Column({
        type: "numeric",
        precision: 12,
        scale: 2,
    })
    amount!: string;

    @Column({
        type: "enum",
        enum: LoanPaymentMethod,
    })
    paymentMethod!: LoanPaymentMethod;

    @Column({
        type: "timestamp",
        default: () => "CURRENT_TIMESTAMP",
    })
    paymentDate!: Date;

    @Column({
        type: "text",
        nullable: true,
    })
    notes!: string | null;

    @CreateDateColumn({
        name: "created_at",
    })
    createdAt!: Date;
}