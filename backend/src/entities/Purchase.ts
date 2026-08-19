import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
} from 'typeorm';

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

    @CreateDateColumn({name:"created_at"})
    createdAt!: Date;
}