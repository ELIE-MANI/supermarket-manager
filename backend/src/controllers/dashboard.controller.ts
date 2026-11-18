
import { Response } from "express";

import {
    getDashboardSummary,
} from "../services/dashboard.service";

import {
    CashFlowValidationError,
} from "../services/cash-flow.service";

import { BusinessRequest } from "../middleware/require-business-access";

export const getDashboardSummaryController = async (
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

        const dashboard = await getDashboardSummary(
            req.businessContext!.businessId,
            startDate,
            endDate
        );

        return res.status(200).json(dashboard);
    } catch (error: unknown) {
        if (error instanceof CashFlowValidationError) {
            return res.status(400).json({
                message: error.message,
            });
        }

        console.error("Dashboard summary error:", error);

        return res.status(500).json({
            message: "Failed to generate dashboard summary",
        });
    }
};
