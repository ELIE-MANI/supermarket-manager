import { Request, Response } from "express";

import {
    getExpenseReport,
} from "../services/expense-report.service";

export async function getExpenseReportController(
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

        const report = await getExpenseReport(
            startDate,
            endDate
        );

        return res.status(200).json(report);
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to generate expense report";

        return res.status(400).json({
            message,
        });
    }
}