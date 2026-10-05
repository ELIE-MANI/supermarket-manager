import { Request, Response } from "express";

import {
    getStockMovementReport,
} from "../services/stock-movement-report.service";
import { getErrorMessage } from "../utils/api-error";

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
        const message = getErrorMessage(error, "Failed to generate stock movement report") ||
            "An unexpected error occurred";

        return res.status(400).json({
            message,
        });
    }
}