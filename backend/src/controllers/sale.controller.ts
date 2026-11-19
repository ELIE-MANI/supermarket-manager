
import { Response } from "express";
import { BusinessRole } from "../entities/BusinessMembership";

import {
    createSale,
    CreateSaleInput,
    getSales,
    getSaleById,
    SaleValidationError,
} from "../services/sale.service";

import { SalePaymentMethod } from "../entities/Sale";
import { BusinessRequest } from "../middleware/require-business-access";

export const createSaleController = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;

        const {
            paymentMethod,
            customerId,
            items,
            notes,
        } = req.body ?? {};

        if (!Object.values(SalePaymentMethod).includes(paymentMethod)) {
            res.status(400).json({
                message:
                    "Payment method must be either 'CASH', 'MTN_MOMO' or 'CREDIT'",
            });
            return;
        }

        if (!Array.isArray(items) || items.length === 0) {
            res.status(400).json({
                message: "Sale must contain at least one item",
            });
            return;
        }

        if (
            customerId !== undefined &&
            customerId !== null &&
            typeof customerId !== "string"
        ) {
            res.status(400).json({
                message: "Customer ID must be a valid UUID",
            });
            return;
        }

        if (
            notes !== undefined &&
            notes !== null &&
            typeof notes !== "string"
        ) {
            res.status(400).json({
                message: "Notes must be a string",
            });
            return;
        }

        const saleInput: CreateSaleInput = {
            paymentMethod,
            customerId: customerId || undefined,
            items,
            notes: notes ?? undefined,
        };

        const sale = await createSale(
            businessId,
            saleInput,
            req.businessContext!.role
        );

        res.status(201).json({
            message: "Sale created successfully",
            sale,
        });
    } catch (error: unknown) {
        if (error instanceof SaleValidationError) {
            res.status(400).json({
                message: error.message,
            });
            return;
        }

        console.error("Error creating sale:", error);

        res.status(500).json({
            message: "Failed to create sale",
        });
    }
};

export const getSalesController = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;

        const sales = await getSales(businessId);

        res.status(200).json(sales);
    } catch (error: unknown) {
        console.error("Error retrieving sales:", error);

        res.status(500).json({
            message: "Failed to retrieve sales",
        });
    }
};

export const getSaleByIdController = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;
        const saleId = String(req.params.id);

        const sale = await getSaleById(businessId, saleId);

        if (!sale) {
            res.status(404).json({
                message: "Sale not found",
            });
            return;
        }

        if (req.businessContext!.role === BusinessRole.CASHIER) {
    const {
        totalCost,
        grossProfit,
        items,
        ...saleWithoutFinancials
    } = sale;

    const safeItems = items.map(
        ({
            unitCost,
            totalCost,
            grossProfit,
            ...safeItem
        }) => safeItem
    );

    res.status(200).json({
        ...saleWithoutFinancials,
        items: safeItems,
    });
    return;
}

res.status(200).json(sale);

    } catch (error: unknown) {
        console.error("Error retrieving sale:", error);

        res.status(500).json({
            message: "Failed to retrieve sale",
        });
    }
};
