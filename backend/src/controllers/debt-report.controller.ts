
import { Response } from "express";

import { BusinessRequest } from "../middleware/require-business-access";

import {
    getDebtReport,
} from "../services/debt-report.service";

export async function getDebtReportController(
    req: BusinessRequest,
    res: Response
) {
    try {
        const report = await getDebtReport(
            req.businessContext!.businessId
        );

        return res.status(200).json(report);
    } catch (error: unknown) {
        console.error("Debt report error:", error);

        return res.status(500).json({
            message: "Failed to generate debt report",
        });
    }
}
