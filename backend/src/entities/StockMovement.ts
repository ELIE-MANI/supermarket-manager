import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from "typeorm";

import { Product } from "./Product";

export enum StockMovementType {
    PURCHASE = "PURCHASE",
    SALE = "SALE",
    ADJUSTMENT_IN = "ADJUSTMENT_IN",
    ADJUSTMENT_OUT = "ADJUSTMENT_OUT",
}

@Entity("stock_movements")
export class StockMovement {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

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
        type: "enum",
        enum: StockMovementType,
    })
    type!: StockMovementType;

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