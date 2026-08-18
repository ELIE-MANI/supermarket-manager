import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

@Entity("categories")
export class Category {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "varchar", length: 100, unique: true })
    name!: string;

    @Column({type:"text", nullable:true})
    description?: string | null;

    @CreateDateColumn({name:"created_at"})
    createdAt!: Date;
    
    @UpdateDateColumn({name:"updated_at"})
    updatedAt!: Date;

}