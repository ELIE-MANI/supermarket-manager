import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
} from 'typeorm';

export enum SalePaymentMethod{
    CASH =" CASH",
    MTN_MOMO = "MTN_MOMO",
    CREDIT = "CREDIT",
}

@Entity("sales")
export class Sale {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({
type:"numeric", precision: 12, scale: 2})
 totalAmount!: string;

 @Column({type:"enum", enum: SalePaymentMethod,})
    paymentMethod!: SalePaymentMethod;

    @Column({type:"timestamp", default: () => "CURRENT_TIMESTAMP"})
    saleDate!: Date;

    @Column({type:"text", nullable:true})
    notes!: string | null;

    @CreateDateColumn({name:"created_at"})
    createdAt!: Date;

}