import { Request, Response } from "express";

import {
    getDebtReport,
} from "../services/debt-report.service";
import { getErrorMessage } from "../utils/api-error";

export async function getDebtReportController(
    _req: Request,
    res: Response
) {
    try {
        const report = await getDebtReport();

        return res.status(200).json(report);
    } catch (error) {
        const message = getErrorMessage(error, "Failed to generate debt report");   

        return res.status(500).json({
            message,
        });
    }
}