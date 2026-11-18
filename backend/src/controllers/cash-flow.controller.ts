
import { Response } from "express";

import {
    getCashFlowSummary,
    CashFlowValidationError,
} from "../services/cash-flow.service";

import { BusinessRequest } from "../middleware/require-business-access";

export const getCashFlowSummaryController = async (
    req: BusinessRequest,
    res: Response
) => {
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

        const summary = await getCashFlowSummary(
            req.businessContext!.businessId,
            startDate,
            endDate
        );

        return res.status(200).json(summary);
    } catch (error: unknown) {
        if (error instanceof CashFlowValidationError) {
            return res.status(400).json({
                message: error.message,
            });
        }

        console.error("Cash flow summary error:", error);

        return res.status(500).json({
            message: "Failed to generate cash flow summary",
        });
    }
};
