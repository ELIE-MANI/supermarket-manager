import { Request, Response } from "express";

import {
    getStockReport,
} from "../services/stock-report.service";

export async function getStockReportController(
    _req: Request,
    res: Response
) {
    try {
        const report = await getStockReport();

        return res.status(200).json(report);
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to generate stock report";

        return res.status(500).json({
            message,
        });
    }
}