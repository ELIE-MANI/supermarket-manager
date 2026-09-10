import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";

export enum ExpensePaymentMethod {
    CASH = "CASH",
    MTN_MOMO = "MTN_MOMO",
}

@Entity("expenses")
export class Expense {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({
        type: "varchar",
        length: 100,
    })
    category!: string;

    @Column({
        type: "numeric",
        precision: 12,
        scale: 2,
    })
    amount!: string;

    @Column({
        type: "enum",
        enum: ExpensePaymentMethod,
    })
    paymentMethod!: ExpensePaymentMethod;

    @Column({
        type: "timestamp",
        default: () => "CURRENT_TIMESTAMP",
    })
    expenseDate!: Date;

    @Column({
        type: "text",
        nullable: true,
    })
    notes!: string | null;

    @CreateDateColumn({
        name: "created_at",
    })
    createdAt!: Date;

    @UpdateDateColumn({
        name: "updated_at",
    })
    updatedAt!: Date;
}