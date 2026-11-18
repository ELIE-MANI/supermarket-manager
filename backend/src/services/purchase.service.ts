
import { DataSource } from "typeorm";
import { validate as isUuid } from "uuid";

import {
    Purchase,
    PaymentMethod,
} from "../entities/Purchase";

import { PurchaseItem } from "../entities/PurchaseItem";

import {
    StockMovement,
    StockMovementType,
} from "../entities/StockMovement";

import { Product } from "../entities/Product";

export interface CreatePurchaseItemInput {
    productId: string;
    quantity: number;
    unitCost: string | number;
}

export interface CreatePurchaseInput {
    paymentMethod: PaymentMethod;
    items: CreatePurchaseItemInput[];
    notes?: string;
}

class PurchaseValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "PurchaseValidationError";
    }
}

class PurchaseProductNotFoundError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "PurchaseProductNotFoundError";
    }
}

export const createPurchase = async (
    dataSource: DataSource,
    businessId: string,
    input: CreatePurchaseInput
) => {
    return dataSource.transaction(async (manager) => {
        if (!Array.isArray(input.items) || input.items.length === 0) {
            throw new PurchaseValidationError(
                "Purchase must contain at least one item"
            );
        }

        // Use integer cents to avoid floating-point accumulation errors.
        let totalCents = 0;

        const purchaseItemsData: Array<{
            product: Product;
            quantity: number;
            unitCost: string;
            totalCost: string;
        }> = [];

        for (const item of input.items) {
            if (
                !item ||
                typeof item !== "object" ||
                !isUuid(item.productId)
            ) {
                throw new PurchaseValidationError(
                    "Each purchase item must have a valid product ID"
                );
            }

            if (
                !Number.isSafeInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                throw new PurchaseValidationError(
                    "Quantity must be a positive whole number"
                );
            }

            if (
                (typeof item.unitCost !== "string" &&
                    typeof item.unitCost !== "number") ||
                (typeof item.unitCost === "string" &&
                    !item.unitCost.trim())
            ) {
                throw new PurchaseValidationError(
                    "Unit cost must be a valid non-negative number"
                );
            }

            const unitCostNumber = Number(item.unitCost);

            if (
                !Number.isFinite(unitCostNumber) ||
                unitCostNumber < 0 ||
                unitCostNumber > 9999999999.99
            ) {
                throw new PurchaseValidationError(
                    "Unit cost must be a valid non-negative number"
                );
            }

            const unitCostCents = Math.round(unitCostNumber * 100);
            const itemCents = unitCostCents * item.quantity;

            if (
                !Number.isSafeInteger(itemCents) ||
                itemCents > 999999999999
            ) {
                throw new PurchaseValidationError(
                    "Purchase item total exceeds the allowed amount"
                );
            }

            totalCents += itemCents;

            if (
                !Number.isSafeInteger(totalCents) ||
                totalCents > 999999999999
            ) {
                throw new PurchaseValidationError(
                    "Purchase total exceeds the allowed amount"
                );
            }

            // Critical: only find products owned by this business.
            const product = await manager.findOne(Product, {
                where: {
                    id: item.productId,
                    businessId,
                },
                lock: {
                    mode: "pessimistic_write",
                },
            });

            if (!product) {
                throw new PurchaseProductNotFoundError(
                    `Product not found: ${item.productId}`
                );
            }

            purchaseItemsData.push({
                product,
                quantity: item.quantity,
                unitCost: (unitCostCents / 100).toFixed(2),
                totalCost: (itemCents / 100).toFixed(2),
            });
        }

        const purchaseRepository = manager.getRepository(Purchase);

        const purchase = purchaseRepository.create({
            businessId,
            totalAmount: (totalCents / 100).toFixed(2),
            paymentMethod: input.paymentMethod,
            notes: input.notes ?? null,
        });

        const savedPurchase = await purchaseRepository.save(purchase);

        const purchaseItemRepository =
            manager.getRepository(PurchaseItem);

        const stockMovementRepository =
            manager.getRepository(StockMovement);

        for (const item of purchaseItemsData) {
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

            // Preserve existing behavior: latest purchase updates buying price.
            item.product.buyingPrice = item.unitCost;

            await manager.save(Product, item.product);
        }

        return savedPurchase;
    });
};

export const getPurchases = async (
    dataSource: DataSource,
    businessId: string
) => {
    return dataSource.getRepository(Purchase).find({
        where: { businessId },
        order: {
            purchaseDate: "DESC",
        },
    });
};

export const getPurchaseById = async (
    dataSource: DataSource,
    businessId: string,
    purchaseId: string
) => {
    const purchase = await dataSource.getRepository(Purchase).findOne({
        where: {
            id: purchaseId,
            businessId,
        },
    });

    if (!purchase) {
        return null;
    }

    const items = await dataSource.getRepository(PurchaseItem).find({
        where: {
            purchase: {
                id: purchase.id,
                businessId,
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
