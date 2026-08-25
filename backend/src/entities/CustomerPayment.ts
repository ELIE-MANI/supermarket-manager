import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn, 

} from 'typeorm';

import { Customer } from './Customer';

export enum CustomerPaymentMethod{
    CASH ="CASH",
    MTN_MOMO = "MTN_MOMO",

}

@Entity("customer_payments")
export class CustomerPayment {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => Customer, {
        nullable: false,
        })
    @JoinColumn({ name: "customer_id" })
    customer!: Customer | null;

    @Column({type:"numeric", precision: 12, scale: 2})
    amount!: string;

    @Column({type:"enum", enum: CustomerPaymentMethod,})
    paymentMethod!: CustomerPaymentMethod;

    @Column({type:"timestamp", default: () => "CURRENT_TIMESTAMP"})
    paymentDate!: Date;

    @Column({type:"text", nullable:true})
    notes!: string | null;

    @CreateDateColumn({name:"created_at"})
    createdAt!: Date;
}