import { Request, Response } from "express";
import {
    createStockAdjustment,
    getStockSummary,
} from "../services/stock.service";

export const getStockSummaryController = async (
    req: Request,
    res: Response
) => {
    try {
        const stock = await getStockSummary();

        return res.status(200).json(stock);
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to retrieve stock";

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
        const message =
            error instanceof Error
                ? error.message
                : "Failed to create stock adjustment";

        return res.status(400).json({
            message,
        });
    }
};