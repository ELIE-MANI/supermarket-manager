import { Request, Response } from "express";
import { getCashFlowSummary } from "../services/cash-flow.service";
import { getErrorMessage } from "../utils/api-error";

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
        const message = getErrorMessage(error, "Failed to generate cash flow summary");

        return res.status(400).json({
            message,
        });
    }
};