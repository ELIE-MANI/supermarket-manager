
import { Response } from "express";

import {
    createLoan,
    getLoans,
    getLoanById,
    recordLoanPayment,
    getLoanPayments,
    LoanValidationError,
    LoanNotFoundError,
} from "../services/loan.service";

import { BusinessRequest } from "../middleware/require-business-access";

function handleLoanError(
    error: unknown,
    res: Response,
    fallback: string
) {
    if (error instanceof LoanNotFoundError) {
        return res.status(404).json({
            message: error.message,
        });
    }

    if (error instanceof LoanValidationError) {
        return res.status(400).json({
            message: error.message,
        });
    }

    console.error(fallback, error);

    return res.status(500).json({
        message: fallback,
    });
}

export async function createLoanController(
    req: BusinessRequest,
    res: Response
) {
    try {
        const loan = await createLoan(
            req.businessContext!.businessId,
            req.body
        );

        return res.status(201).json({
            message: "Loan created successfully",
            loan,
        });
    } catch (error: unknown) {
        return handleLoanError(
            error,
            res,
            "Failed to create loan"
        );
    }
}

export async function getLoansController(
    req: BusinessRequest,
    res: Response
) {
    try {
        const loans = await getLoans(
            req.businessContext!.businessId
        );

        return res.status(200).json({ loans });
    } catch (error: unknown) {
        return handleLoanError(
            error,
            res,
            "Failed to fetch loans"
        );
    }
}

export async function getLoanByIdController(
    req: BusinessRequest,
    res: Response
) {
    try {
        const loan = await getLoanById(
            req.businessContext!.businessId,
            String(req.params.id)
        );

        return res.status(200).json(loan);
    } catch (error: unknown) {
        return handleLoanError(
            error,
            res,
            "Failed to fetch loan"
        );
    }
}

export async function createLoanPaymentController(
    req: BusinessRequest,
    res: Response
) {
    try {
        const payment = await recordLoanPayment(
            req.businessContext!.businessId,
            req.body
        );

        return res.status(201).json({
            message: "Loan payment recorded successfully",
            payment,
        });
    } catch (error: unknown) {
        return handleLoanError(
            error,
            res,
            "Failed to record loan payment"
        );
    }
}

export async function getLoanPaymentsController(
    req: BusinessRequest,
    res: Response
) {
    try {
        const payments = await getLoanPayments(
            req.businessContext!.businessId,
            String(req.params.id)
        );

        return res.status(200).json({ payments });
    } catch (error: unknown) {
        return handleLoanError(
            error,
            res,
            "Failed to fetch loan payments"
        );
    }
}
