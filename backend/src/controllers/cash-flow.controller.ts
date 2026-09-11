import { Request, Response } from "express";
import { getCashFlowSummary } from "../services/cash-flow.service";

export const getCashFlowSummaryController = async (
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

        const summary = await getCashFlowSummary(
            startDate,
            endDate
        );

        return res.status(200).json(summary);
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to generate cash flow summary";

        return res.status(400).json({
            message,
        });
    }
};