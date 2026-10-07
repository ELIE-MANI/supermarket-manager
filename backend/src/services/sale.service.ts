import { AppDataSource } from "../config/database";
import { Product } from "../entities/Product";
import { Sale, SalePaymentMethod } from "../entities/Sale";
import { SaleItem } from "../entities/SaleItem";
import { StockMovement, StockMovementType } from "../entities/StockMovement";
import { Customer } from "../entities/Customer";

export interface CreateSaleItemInput {
    productId: string;
    quantity: number;
    unitPrice?: string;
}

export interface CreateSaleInput {
    paymentMethod: SalePaymentMethod;
    customerId?: string;
    items: CreateSaleItemInput[];
    notes?: string;
}

export const createSale = async (
    input: CreateSaleInput,
): Promise<Sale> => {
    return AppDataSource.transaction(async (manager) => {
      if (!input.items || input.items.length === 0) {
        throw new Error("Sale must contain at least one item");
    }
    let customer: Customer | null = null;

if (input.paymentMethod === SalePaymentMethod.CREDIT) {
    if (!input.customerId) {
        throw new Error(
            "Customer is required for credit sales"
        );
    }

    customer = await manager.findOne(Customer, {
        where: {
            id: input.customerId,
            isActive: true,
        },
    });

    if (!customer) {
        throw new Error(
            "Customer not found or inactive"
        );
    }
} else if (input.customerId) {
    customer = await manager.findOne(Customer, {
        where: {
            id: input.customerId,
            isActive: true,
        },
    });

    if (!customer) {
        throw new Error(
            "Customer not found or inactive"
        );
    }
}
    let totalAmount = 0;
    
        const saleItemsData: Array<{
            product: Product;
            quantity: number;
            unitCost: string;
            unitPrice: string;
            totalPrice: string;
        }> = [];

        
    for (const item of input.items) {
        if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
            throw new Error("Quantity must be a positive whole number");
        }

        const product = await manager.findOne(Product, {
            where: {
                id: item.productId,
            },
        });

        if (!product) {
            throw new Error(`Product with id ${item.productId} was not found`);
        }

          /*
             * For now, stock is calculated from stock_movements.
             * PURCHASE = positive quantity
             * SALE = negative quantity
             */

          
        const stockResult  = await manager
        .createQueryBuilder(StockMovement, "stock_movement")
        .select("COALESCE(SUM(stock_movement.quantity), 0)", "stock")
        .where("stock_movement.product_id = :productId", { productId: product.id })  
        .getRawOne();

        const currentStock = Number(stockResult.stock);

        if (currentStock < item.quantity) {
            throw new Error(
                `Insufficient stock for product ${product.name}. Current stock: ${currentStock}, requested: ${item.quantity}`

            );
        }

        const unitPrice = item.unitPrice ?? product.sellingPrice;
        const parsedUnitPrice = Number(unitPrice);

        if (!Number.isFinite(parsedUnitPrice) || parsedUnitPrice < 0) {
            throw new Error(
                `Invalid selling price for product ${product.name}: ${unitPrice}`
            );
        }

        const totalPrice = (parsedUnitPrice * item.quantity);
        
        totalAmount += totalPrice;

   const parsedUnitCost = Number(product.buyingPrice);

if (
    Number.isNaN(parsedUnitCost) ||
    parsedUnitCost < 0
) {
    throw new Error(
        `Invalid buying price for ${product.name}`
    );
}

saleItemsData.push({
    product,
    quantity: item.quantity,
    unitCost: parsedUnitCost.toFixed(2),
    unitPrice: parsedUnitPrice.toFixed(2),
    totalPrice: totalPrice.toFixed(2),
});
    }

 const sale = manager.create(Sale, {
    totalAmount: totalAmount.toFixed(2),
    paymentMethod: input.paymentMethod,
    customer,
    notes: input.notes ?? null,
});

    const savedSale = await manager.save(Sale, sale);

    for(const itemData of saleItemsData){
       const saleItem = manager.create(SaleItem, {
            sale: savedSale,
            product: itemData.product,
            quantity: itemData.quantity,
            unitCost: itemData.unitCost,
            unitPrice: itemData.unitPrice,
            totalPrice: itemData.totalPrice,
        });
        await manager.save(SaleItem, saleItem);
       
        const stockMovement = manager.create(StockMovement, {
            product: itemData.product,
            quantity: -itemData.quantity,
            type: StockMovementType.SALE,
            notes: `Sale ${savedSale.id}`,
        });
        await manager.save(StockMovement, stockMovement);
    
    }

            return savedSale;

    });

}

export const getSales = async () => {
    return AppDataSource.getRepository(Sale).find({
        relations: {
            customer: true,
        },
        order: {
            saleDate: "DESC",
        },
    });
};

export const getSaleById = async (saleId: string) => {
    const saleRepository =
        AppDataSource.getRepository(Sale);

    const sale = await saleRepository.findOne({
        where: {
            id: saleId,
        },
        relations: {
            customer: true,
        },
    });

    if (!sale) {
        throw new Error("Sale not found");
    }

    const saleItemRepository =
        AppDataSource.getRepository(SaleItem);

    const items = await saleItemRepository.find({
        where: {
            sale: {
                id: saleId,
            },
        },
        relations: {
            product: true,
        },
    });

    const formattedItems = items.map((item) => {
        const quantity = item.quantity;
        const unitCost = Number(item.unitCost);
        const unitPrice = Number(item.unitPrice);
        const totalPrice = Number(item.totalPrice);

        const totalCost = quantity * unitCost;
        const grossProfit = totalPrice - totalCost;

        return {
            id: item.id,
            product: {
                id: item.product.id,
                name: item.product.name,
                sku: item.product.sku,
            },
            quantity,
            unitCost,
            unitPrice,
            totalPrice,
            totalCost,
            grossProfit,
        };
    });

    const totalCost = formattedItems.reduce(
        (total, item) => total + item.totalCost,
        0
    );

    const grossProfit = formattedItems.reduce(
        (total, item) => total + item.grossProfit,
        0
    );

    return {
        ...sale,
        totalAmount: Number(sale.totalAmount),
        items: formattedItems,
        totalCost,
        grossProfit,
    };
};