import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
    JoinColumn,
    ManyToOne,
    RelationId,
} from 'typeorm';
import { Category } from './Category';

@Entity("products")
export class Product {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "varchar", length: 150 })
    name!: string;

    @Column({ type: "varchar", length: 50, unique: true })
    sku!: string;

    @Column({type: "varchar", length: 100, unique:true, nullable:true})
    barcode!: string | null;

    @Column({type: "numeric", precision: 12, scale: 2})
    sellingPrice!: string;

    @Column({type: "integer", default: 5})
    minimumStock!: number;

    @Column({type: "boolean", default: true})
    isActive!: boolean;

  @ManyToOne(() => Category, (category) => category.products, {
    nullable: false,
    })
    @JoinColumn({ name: "category_id" })
    category!: Category;

   @RelationId((product: Product) => product.category)
    categoryId!: string;
    
    @CreateDateColumn({ name: "created_at" })
    createdAt!: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt!: Date;

}