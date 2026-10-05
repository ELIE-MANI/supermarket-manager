import { Request, Response } from "express";

import {
    getStockReport,
} from "../services/stock-report.service";
import { getErrorMessage } from "../utils/api-error";

export async function getStockReportController(
    _req: Request,
    res: Response
) {
    try {
        const report = await getStockReport();

        return res.status(200).json(report);
    } catch (error) {
        const message = getErrorMessage(error, "Failed to generate stock report") ||
            "An unexpected error occurred ";

        return res.status(500).json({
            message,
        });
    }
}