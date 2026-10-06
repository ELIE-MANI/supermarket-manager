import {DataSource} from "typeorm";

import {Purchase, PaymentMethod} from "../entities/Purchase";
import {PurchaseItem} from "../entities/PurchaseItem";

import {
    StockMovement,
    StockMovementType,
} from "../entities/StockMovement";
import {Product} from "../entities/Product";

export interface CreatePurchaseItemInput {
    productId: string;
    quantity: number;
    unitCost: string;
}

export interface CreatePurchaseInput {
    paymentMethod: PaymentMethod;
    items: CreatePurchaseItemInput[];
    notes?: string;
}

export const createPurchase = async (
    dataSource: DataSource,
    input: CreatePurchaseInput
) => {
    return dataSource.transaction(async (manager) => {
        if(!input.items || input.items.length === 0) {
            throw new Error("Purchase must contain at least one item");
        }
    let totalAmount = 0;

    const purchaseItemsData: Array<{
        product: Product;
        quantity: number;
        unitCost: string;
        totalCost: string;
    }> = [];

    for (const item of input.items){
        if(!Number.isInteger(item.quantity) || item.quantity <= 0){
            throw new Error(
                "Quantity must be a positive whole number"
            );
        }

        const unitCostNum = Number(item.unitCost);
        if(!Number.isFinite(unitCostNum) || unitCostNum < 0){
            throw new Error("unit cost must be a valid positive number");
        }

        const product = await manager.findOne(Product,{
            where: {
                id: item.productId
            },
        });

        if(!product){
            throw new Error(
                `Product not found: ${item.productId}`
            );
        }

        const itemTotal = item.quantity * unitCostNum;

        totalAmount += itemTotal;

        purchaseItemsData.push({
            product,
            quantity: item.quantity,
            unitCost: unitCostNum.toFixed(2),
            totalCost: itemTotal.toFixed(2),
        });
    }
   const purchaseRepository = manager.getRepository(Purchase);

    const purchase = purchaseRepository.create({

        totalAmount: totalAmount.toFixed(2),
        paymentMethod: input.paymentMethod,
        notes: input.notes ?? null,
    });

    const savedPurchase = await purchaseRepository.save(purchase);

    const purchaseItemRepository = manager.getRepository(PurchaseItem);
    const stockMovementRepository = manager.getRepository(StockMovement);

    for (const item of purchaseItemsData){
        const purchaseItem = purchaseItemRepository.create({
            purchase: savedPurchase,
            product: item.product,
            quantity: item.quantity,
            unitCost: item.unitCost,
            totalCost: item.totalCost,
        });
        await purchaseItemRepository.save(purchaseItem);

        const stockMovement = stockMovementRepository.create({
            product: item.product,
            quantity: item.quantity,
            type: StockMovementType.PURCHASE,
            notes: `Purchase ${savedPurchase.id}`,
        });
        await stockMovementRepository.save(stockMovement);
        
        item.product.buyingPrice = item.unitCost;

        await manager.save(Product, item.product);
    }

    return savedPurchase
        });
    };

export const getPurchases = async (
    dataSource: DataSource
) => {
    const purchaseRepository = dataSource.getRepository(Purchase);

    return purchaseRepository.find({
        order: {
            purchaseDate: "DESC",
        },
    });
};

export const getPurchaseById = async (
    dataSource: DataSource,
    purchaseId: string
) => {
    const purchaseRepository =
        dataSource.getRepository(Purchase);

    const purchase = await purchaseRepository.findOne({
        where: {
            id: purchaseId,
        },
    });

    if (!purchase) {
        throw new Error("Purchase not found");
    }

    const purchaseItemRepository =
        dataSource.getRepository(PurchaseItem);

    const items = await purchaseItemRepository.find({
        where: {
            purchase: {
                id: purchaseId,
            },
        },
        relations: {
            product: true,
        },
    });

    return {
        ...purchase,
        items,
    };
};

