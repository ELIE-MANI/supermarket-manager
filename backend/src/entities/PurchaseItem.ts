import {
    Column,
    Entity,
    PrimaryGeneratedColumn,
    JoinColumn,
    ManyToOne,
    } from 'typeorm';

import { Product } from './Product';
import { Purchase } from './Purchase';

@Entity("purchase_items")
export class PurchaseItem {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

   @ManyToOne(() => Purchase, (purchase) => purchase.id, {
        nullable: false,
        onDelete: "CASCADE",
    })
    @JoinColumn({ name: "purchase_id" })
    purchase!: Purchase;
   
    @ManyToOne(() => Product, (product) => product.id, {
        nullable: false,
        })
    
    @JoinColumn({ name: "product_id" })
    product!: Product;

    @Column({type: "integer",})
    quantity!: number;

    @Column({type: "numeric", precision: 12, scale: 2})
    unitCost!: string;

    @Column({
        type: "numeric",
        precision: 12,
        scale: 2,
    })
    totalCost!: string;
}