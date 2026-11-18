
import { Response } from "express";

import { BusinessRequest } from "../middleware/require-business-access";
import { getStockReport } from "../services/stock-report.service";

export async function getStockReportController(
    req: BusinessRequest,
    res: Response
) {
    try {
        const report = await getStockReport(
            req.businessContext!.businessId
        );

        return res.status(200).json(report);
    } catch (error: unknown) {
        console.error("Stock report error:", error);

        return res.status(500).json({
            message: "Failed to generate stock report",
        });
    }
}
