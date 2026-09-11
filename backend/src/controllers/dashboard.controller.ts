import { Request, Response } from "express";
import { getDashboardSummary } from "../services/dashboard.service";

export const getDashboardSummaryController = async (
    req: Request,
    res: Response
) => {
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

        const dashboard = await getDashboardSummary(
            startDate,
            endDate
        );

        return res.status(200).json(dashboard);
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to generate dashboard summary";

        return res.status(400).json({
            message,
        });
    }
};