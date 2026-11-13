import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

import { OneToMany } from 'typeorm';
import { Product } from './Product';
import { JoinColumn, ManyToOne,Index } from "typeorm";
import { Business } from "./Business";

@Entity("categories")
@Index("UQ_categories_business_name", ["businessId", "name"], {
    unique: true,
})
export class Category {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "varchar", length: 100 })
    name!: string;

    @Column({type:"text", nullable:true})
    description?: string | null;

    @OneToMany(() => Product, (product) => product.category)
    products!: Product[]


        @Column({ name: "businessId", type: "uuid" })
        businessId!: string;

        @ManyToOne(() => Business, {
            nullable: false,
            onDelete: "RESTRICT",
        })
        @JoinColumn({ name: "businessId" })
        business!: Business;


    @CreateDateColumn({name:"created_at"})
    createdAt!: Date;

    @UpdateDateColumn({name:"updated_at"})
    updatedAt!: Date;

}