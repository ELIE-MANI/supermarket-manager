import { Request, Response } from "express";

import {
    createLoan,
    getLoans,
    getLoanById,
    recordLoanPayment,
    getLoanPayments,
} from "../services/loan.service";
import { getErrorMessage } from "../utils/api-error";

export async function createLoanController(
    req: Request,
    res: Response
) {
    try {
        const loan = await createLoan(req.body);

        return res.status(201).json({
            message: "Loan created successfully",
            loan,
        });
    } catch (error) {
        const message = getErrorMessage(error, "Failed to create loan");

        return res.status(400).json({
            message,
        });
    }
}

export async function getLoansController(
    req: Request,
    res: Response
) {
    try {
        const loans = await getLoans();

        return res.status(200).json({
            loans,
        });
    } catch (error) {
        const message = getErrorMessage(error, "Failed to fetch loans");

        return res.status(500).json({
            message,
        });
    }
}

export async function getLoanByIdController(
    req: Request,
    res: Response
) {
    try {
        const loan = await getLoanById(req.params.id as string);

        return res.status(200).json(loan);
    } catch (error) {
        const message = getErrorMessage(error, "Failed to fetch loan");

        return res.status(404).json({
            message,
        });
    }
}

export async function createLoanPaymentController(
    req: Request,
    res: Response
) {
    try {
        const payment = await recordLoanPayment({
            ...req.body,
            loanId: req.body.loanId,
        });

        return res.status(201).json({
            message: "Loan payment recorded successfully",
            payment,
        });
    } catch (error) {
        const message = getErrorMessage(error, "Failed to record loan payment");

        return res.status(400).json({
            message,
        });
    }
}

export async function getLoanPaymentsController(
    req: Request,
    res: Response
) {
    try {
        const payments = await getLoanPayments(
            req.params.id as string
        );

        return res.status(200).json({
            payments,
        });
    } catch (error) {
        const message = getErrorMessage(
            error,
            "Failed to fetch loan payments"
        );

        if (message === "Loan not found") {
            return res.status(404).json({
                message,
            });
        }

        return res.status(500).json({
            message,
        });
    }
}