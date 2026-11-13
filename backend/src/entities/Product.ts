import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
    Index
} from "typeorm";
import { Business } from "./Business";
import { Category } from "./Category";

@Entity("products")
@Index("UQ_products_business_sku", ["businessId", "sku"], {
    unique: true,
})
@Index("UQ_products_business_barcode", ["businessId", "barcode"], {
    unique: true,
})
export class Product {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({
        type: "varchar",
        length: 150,
    })
    name!: string;

    @Column({
        type: "varchar",
        length: 50,
    
    })
    sku!: string;

    @Column({
        type: "varchar",
        length: 100,
        nullable: true,
    })
    barcode!: string | null;

    @Column({
        type: "numeric",
        precision: 12,
        scale: 2,
    })
    buyingPrice!: string;

    @Column({
        type: "numeric",
        precision: 12,
        scale: 2,
    })
    sellingPrice!: string;

    @Column({
        type: "integer",
        default: 5,
    })
    minimumStock!: number;

    @Column({
        type: "boolean",
        default: true,
    })
    isActive!: boolean;

    @ManyToOne(() => Category, {
        nullable: false,
    })
    @JoinColumn({ name: "category_id" })
    category!: Category;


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