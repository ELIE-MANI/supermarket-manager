
import { validate as isUuid } from "uuid";
import { BusinessRole } from "../entities/BusinessMembership";

import { AppDataSource } from "../config/database";
import { Product } from "../entities/Product";
import { Sale, SalePaymentMethod } from "../entities/Sale";
import { SaleItem } from "../entities/SaleItem";
import {
    StockMovement,
    StockMovementType,
} from "../entities/StockMovement";
import { Customer } from "../entities/Customer";

export interface CreateSaleItemInput {
    productId: string;
    quantity: number;
    unitPrice?: string | number;
}

export interface CreateSaleInput {
    paymentMethod: SalePaymentMethod;
    customerId?: string;
    items: CreateSaleItemInput[];
    notes?: string;
}

export class SaleValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "SaleValidationError";
    }
}

const MAX_AMOUNT_CENTS = 999999999999;

function toCents(value: unknown, label: string): number {
    if (
        (typeof value !== "string" && typeof value !== "number") ||
        (typeof value === "string" && !value.trim())
    ) {
        throw new SaleValidationError(
            `${label} must be a valid non-negative number`
        );
    }

    const number = Number(value);

    if (
        !Number.isFinite(number) ||
        number < 0 ||
        number > 9999999999.99
    ) {
        throw new SaleValidationError(
            `${label} must be a valid non-negative number`
        );
    }

    const cents = Math.round(number * 100);

    if (!Number.isSafeInteger(cents)) {
        throw new SaleValidationError(`${label} is too large`);
    }

    return cents;
}

function money(cents: number): string {
    return (cents / 100).toFixed(2);
}

export const createSale = async (
    businessId: string,
    input: CreateSaleInput,
    role: BusinessRole
): Promise<Sale> => {
    if (!Array.isArray(input.items) || input.items.length === 0) {
        throw new SaleValidationError(
            "Sale must contain at least one item"
        );
    }

    if (role === BusinessRole.CASHIER) {
    const hasPriceOverride = input.items.some(
        (item) =>
            item &&
            typeof item === "object" &&
            item.unitPrice !== undefined
    );

    if (hasPriceOverride) {
        throw new SaleValidationError(
            "Cashiers cannot override product selling prices"
        );
    }
}
    // Validate and combine duplicate product lines before checking stock.
    const requestedItems = new Map<
        string,
        {
            productId: string;
            quantity: number;
            unitPrice?: string | number;
        }
    >();

    for (const item of input.items) {
        if (
            !item ||
            typeof item !== "object" ||
            !isUuid(item.productId)
        ) {
            throw new SaleValidationError(
                "Each sale item must contain a valid product ID"
            );
        }

        if (
            !Number.isSafeInteger(item.quantity) ||
            item.quantity <= 0
        ) {
            throw new SaleValidationError(
                "Quantity must be a positive whole number"
            );
        }

        const key = item.productId.toLowerCase();
        const existing = requestedItems.get(key);

        if (existing) {
            if (
                existing.unitPrice !== item.unitPrice
            ) {
                throw new SaleValidationError(
                    "Duplicate product lines must use the same unit price"
                );
            }

            const combinedQuantity =
                existing.quantity + item.quantity;

            if (!Number.isSafeInteger(combinedQuantity)) {
                throw new SaleValidationError(
                    "Combined product quantity is too large"
                );
            }

            existing.quantity = combinedQuantity;
        } else {
            requestedItems.set(key, {
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
            });
        }
    }

    // Stable lock order reduces deadlock risk for multi-product sales.
    const orderedItems = [...requestedItems.values()].sort(
        (a, b) => a.productId.localeCompare(b.productId)
    );

    return AppDataSource.transaction(async (manager) => {
        let customer: Customer | null = null;

        if (input.paymentMethod === SalePaymentMethod.CREDIT) {
            if (!input.customerId) {
                throw new SaleValidationError(
                    "Customer is required for credit sales"
                );
            }
        }

        if (input.customerId) {
            if (!isUuid(input.customerId)) {
                throw new SaleValidationError(
                    "Customer ID must be a valid UUID"
                );
            }

            customer = await manager.findOne(Customer, {
                where: {
                    id: input.customerId,
                    businessId,
                    isActive: true,
                },
            });

            if (!customer) {
                throw new SaleValidationError(
                    "Customer not found or inactive"
                );
            }
        }

        let totalCents = 0;

        const saleItemsData: Array<{
            product: Product;
            quantity: number;
            unitCost: string;
            unitPrice: string;
            totalPrice: string;
        }> = [];

        for (const item of orderedItems) {
            // Lock the product before calculating available stock.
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
                throw new SaleValidationError(
                    `Product with id ${item.productId} was not found`
                );
            }

            const stockResult = await manager
                .createQueryBuilder(StockMovement, "movement")
                .select(
                    "COALESCE(SUM(movement.quantity), 0)",
                    "stock"
                )
                .where(
                    "movement.product_id = :productId",
                    { productId: product.id }
                )
                .getRawOne();

            const currentStock = Number(stockResult?.stock ?? 0);

            if (currentStock < item.quantity) {
                throw new SaleValidationError(
                    `Insufficient stock for product ${product.name}. Current stock: ${currentStock}, requested: ${item.quantity}`
                );
            }

            const unitPriceCents = toCents(
                item.unitPrice ?? product.sellingPrice,
                `Selling price for ${product.name}`
            );

            const unitCostCents = toCents(
                product.buyingPrice,
                `Buying price for ${product.name}`
            );

            const itemTotalCents =
                unitPriceCents * item.quantity;

            if (
                !Number.isSafeInteger(itemTotalCents) ||
                itemTotalCents > MAX_AMOUNT_CENTS
            ) {
                throw new SaleValidationError(
                    "Sale item total exceeds the allowed amount"
                );
            }

            totalCents += itemTotalCents;

            if (
                !Number.isSafeInteger(totalCents) ||
                totalCents > MAX_AMOUNT_CENTS
            ) {
                throw new SaleValidationError(
                    "Sale total exceeds the allowed amount"
                );
            }

            saleItemsData.push({
                product,
                quantity: item.quantity,
                unitCost: money(unitCostCents),
                unitPrice: money(unitPriceCents),
                totalPrice: money(itemTotalCents),
            });
        }

        const sale = manager.create(Sale, {
            businessId,
            totalAmount: money(totalCents),
            paymentMethod: input.paymentMethod,
            customer,
            notes: input.notes ?? null,
        });

        const savedSale = await manager.save(Sale, sale);

        for (const item of saleItemsData) {
            const saleItem = manager.create(SaleItem, {
                sale: savedSale,
                product: item.product,
                quantity: item.quantity,
                unitCost: item.unitCost,
                unitPrice: item.unitPrice,
                totalPrice: item.totalPrice,
            });

            await manager.save(SaleItem, saleItem);

            const movement = manager.create(StockMovement, {
                product: item.product,
                quantity: -item.quantity,
                type: StockMovementType.SALE,
                notes: `Sale ${savedSale.id}`,
            });

            await manager.save(StockMovement, movement);
        }

        return savedSale;
    });
};

export const getSales = async (businessId: string) => {
    return AppDataSource.getRepository(Sale).find({
        where: { businessId },
        relations: {
            customer: true,
        },
        order: {
            saleDate: "DESC",
        },
    });
};

export const getSaleById = async (
    businessId: string,
    saleId: string
) => {
    const sale = await AppDataSource.getRepository(Sale).findOne({
        where: {
            id: saleId,
            businessId,
        },
        relations: {
            customer: true,
        },
    });

    if (!sale) {
        return null;
    }

    const items = await AppDataSource.getRepository(SaleItem).find({
        where: {
            sale: {
                id: sale.id,
                businessId,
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
