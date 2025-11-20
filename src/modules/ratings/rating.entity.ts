import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity('ratings')
export class RatingEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ type: 'int', name: 'product_id' })
  productId: number;

  @Column({ type: 'decimal', precision: 3, scale: 2 , transformer: {
    to: (value: number) => value,
    from: (value: string) => parseFloat(value),
  }})
  rate: number;

  @Column({ type: 'int' })
  count: number;

  @CreateDateColumn({ name: 'created_at'})
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ nullable: true, name: 'deleted_at' })
  deletedAt?: Date;
}