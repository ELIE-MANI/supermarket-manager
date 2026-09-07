import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from "typeorm";

import { Product } from "./Product";
import { Sale } from "./Sale";

@Entity("sale_items")
export class SaleItem {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => Sale, {
        nullable: false,
        onDelete: "CASCADE",
    })
    @JoinColumn({ name: "sale_id" })
    sale!: Sale;

    @ManyToOne(() => Product, {
        nullable: false,
    })
    @JoinColumn({ name: "product_id" })
    product!: Product;

    @Column({
        type: "integer",
    })
    quantity!: number;

    @Column({
        type: "numeric",
        precision: 12,
        scale: 2,
    })
    unitCost!: string;

    @Column({
        type: "numeric",
        precision: 12,
        scale: 2,
    })
    unitPrice!: string;

    @Column({
        type: "numeric",
        precision: 12,
        scale: 2,
    })
    totalPrice!: string;
}