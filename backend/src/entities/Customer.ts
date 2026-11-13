import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

import { JoinColumn, ManyToOne } from "typeorm";
import { Business } from "./Business";

@Entity("customers")
export class Customer {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type:"varchar", length: 150,})
     name!: string;

     @Column({type:"varchar", length:30, nullable:true})
     phone!: string | null;

     @Column({type:"text", nullable:true})
     notes!: string | null;

     @Column({type:"boolean", default: true})
     isActive!: boolean;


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