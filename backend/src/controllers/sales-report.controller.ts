
import { Response } from "express";

import { BusinessRequest } from "../middleware/require-business-access";
import { getSalesReport } from "../services/sales-report.service";
import { CashFlowValidationError } from "../services/cash-flow.service";

export async function getSalesReportController(
    req: BusinessRequest,
    res: Response
) {
    try {
        const { startDate, endDate } = req.query;

        if (
            typeof startDate !== "string" ||
            typeof endDate !== "string"
        ) {
            return res.status(400).json({
                message: "startDate and endDate are required",
            });
        }

        const report = await getSalesReport(
            req.businessContext!.businessId,
            startDate,
            endDate
        );

        return res.status(200).json(report);
    } catch (error: unknown) {
        if (error instanceof CashFlowValidationError) {
            return res.status(400).json({
                message: error.message,
            });
        }

        console.error("Sales report error:", error);

        return res.status(500).json({
            message: "Failed to generate sales report",
        });
    }
}
