import { Request, Response } from "express";
import {
    createStockAdjustment,
    getStockSummary,
    getStockHistory,
} from "../services/stock.service";
import { getErrorMessage } from "../utils/api-error";

export const getStockSummaryController = async (
    req: Request,
    res: Response
) => {
    try {
        const { status } = req.query;

        if (status === undefined) {
            const stock = await getStockSummary();

            return res.status(200).json(stock);
        }

        if (typeof status !== "string") {
            return res.status(400).json({
                message: "Invalid stock status",
            });
        }

        if (
            status !== "IN_STOCK" &&
            status !== "LOW_STOCK" &&
            status !== "OUT_OF_STOCK"
        ) {
            return res.status(400).json({
                message: "Invalid stock status",
            });
        }

        const stock = await getStockSummary(status);

        return res.status(200).json(stock);
    } catch (error) {
        const message = getErrorMessage(error, "Failed to retrieve stock") ||
            "An unexpected error occurred";

        return res.status(400).json({
            message,
        });
    }
};

export const createStockAdjustmentController = async (
    req: Request,
    res: Response
) => {
    try {
        const adjustment = await createStockAdjustment(req.body);

        return res.status(201).json(adjustment);
    } catch (error) {
        const message = getErrorMessage(error, "Failed to create stock adjustment") ||
            "An unexpected error occurred";

        return res.status(400).json({
            message,
        });
    }
};

export const getStockHistoryController = async (
    req: Request,
    res: Response
) => {
    try {
        const productId = Array.isArray(req.params.productId)
            ? req.params.productId[0]
            : req.params.productId;

        const history = await getStockHistory(productId);

        return res.status(200).json(history);
    } catch (error) {
        const message = getErrorMessage(error, "Failed to retrieve stock history") ||
            "An unexpected error occurred";

        return res.status(404).json({
            message,
        });
    }
};