import { Request, Response } from "express";

import {
    getStockMovementReport,
} from "../services/stock-movement-report.service";

export async function getStockMovementReportController(
    req: Request,
    res: Response
) {
    try {
        const { startDate, endDate } = req.query;

        if (
            typeof startDate !== "string" ||
            typeof endDate !== "string"
        ) {
            return res.status(400).json({
                message:
                    "startDate and endDate are required",
            });
        }

        const report =
            await getStockMovementReport(
                startDate,
                endDate
            );

        return res.status(200).json(report);
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to generate stock movement report";

        return res.status(400).json({
            message,
        });
    }
}