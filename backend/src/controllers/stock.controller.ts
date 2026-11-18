
import { Response } from "express";

import {
    createStockAdjustment,
    getStockSummary,
    getStockHistory,
    StockValidationError,
    StockProductNotFoundError,
    StockSummary,
} from "../services/stock.service";

import { BusinessRequest } from "../middleware/require-business-access";

export const getStockSummaryController = async (
    req: BusinessRequest,
    res: Response
) => {
    try {
        const status = req.query.status;

        if (
            status !== undefined &&
            (
                typeof status !== "string" ||
                !["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"].includes(status)
            )
        ) {
            return res.status(400).json({
                message: "Invalid stock status",
            });
        }

        const stock = await getStockSummary(
            req.businessContext!.businessId,
            status as StockSummary["status"] | undefined
        );

        return res.status(200).json(stock);
    } catch (error: unknown) {
        console.error("Error retrieving stock:", error);

        return res.status(500).json({
            message: "Failed to retrieve stock",
        });
    }
};

export const createStockAdjustmentController = async (
    req: BusinessRequest,
    res: Response
) => {
    try {
        const adjustment = await createStockAdjustment(
            req.businessContext!.businessId,
            req.body
        );

        return res.status(201).json(adjustment);
    } catch (error: unknown) {
        if (error instanceof StockValidationError) {
            return res.status(400).json({
                message: error.message,
            });
        }

        if (error instanceof StockProductNotFoundError) {
            return res.status(404).json({
                message: error.message,
            });
        }

        console.error("Error creating stock adjustment:", error);

        return res.status(500).json({
            message: "Failed to create stock adjustment",
        });
    }
};

export const getStockHistoryController = async (
    req: BusinessRequest,
    res: Response
) => {
    try {
        const productId = String(req.params.productId);

        const history = await getStockHistory(
            req.businessContext!.businessId,
            productId
        );

        return res.status(200).json(history);
    } catch (error: unknown) {
        if (error instanceof StockProductNotFoundError) {
            return res.status(404).json({
                message: error.message,
            });
        }

        console.error("Error retrieving stock history:", error);

        return res.status(500).json({
            message: "Failed to retrieve stock history",
        });
    }
};
