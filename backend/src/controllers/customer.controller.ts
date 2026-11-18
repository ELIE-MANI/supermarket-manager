
import { Response } from "express";

import {
    createCustomer,
    getCustomers,
    getCustomerById,
    CustomerValidationError,
} from "../services/customer.service";

import {
    createCustomerPayment,
    getCustomerBalance,
    getCustomerPayments,
    CustomerPaymentValidationError,
} from "../services/customer-payment.service";

import { BusinessRequest } from "../middleware/require-business-access";

export const createCustomerController = async (
    req: BusinessRequest,
    res: Response
) => {
    try {
        const businessId = req.businessContext!.businessId;
        const customer = await createCustomer(businessId, req.body);

        return res.status(201).json({
            message: "Customer created successfully",
            customer,
        });
    } catch (error: unknown) {
        if (error instanceof CustomerValidationError) {
            return res.status(400).json({
                message: error.message,
            });
        }

        console.error("Error creating customer:", error);
        return res.status(500).json({
            message: "Failed to create customer",
        });
    }
};

export const getCustomersController = async (
    req: BusinessRequest,
    res: Response
) => {
    try {
        const customers = await getCustomers(
            req.businessContext!.businessId
        );

        return res.status(200).json({ customers });
    } catch (error: unknown) {
        console.error("Error fetching customers:", error);
        return res.status(500).json({
            message: "Failed to fetch customers",
        });
    }
};

export const createCustomerPaymentController = async (
    req: BusinessRequest,
    res: Response
) => {
    try {
        const payment = await createCustomerPayment(
            req.businessContext!.businessId,
            req.body
        );

        return res.status(201).json({
            message: "Customer payment recorded successfully",
            payment,
        });
    } catch (error: unknown) {
        if (error instanceof CustomerPaymentValidationError) {
            const notFound =
                error.message === "Customer not found or inactive";

            return res.status(notFound ? 404 : 400).json({
                message: error.message,
            });
        }

        console.error("Create customer payment error:", error);
        return res.status(500).json({
            message: "Failed to record customer payment",
        });
    }
};

export const getCustomerBalanceController = async (
    req: BusinessRequest,
    res: Response
) => {
    try {
        const customerId = String(req.params.id);

        const balance = await getCustomerBalance(
            req.businessContext!.businessId,
            customerId
        );

        return res.status(200).json(balance);
    } catch (error: unknown) {
        if (
            error instanceof Error &&
            error.message === "Customer not found or inactive"
        ) {
            return res.status(404).json({
                message: error.message,
            });
        }

        console.error("Get customer balance error:", error);
        return res.status(500).json({
            message: "Failed to get customer balance",
        });
    }
};

export const getCustomerByIdController = async (
    req: BusinessRequest,
    res: Response
) => {
    try {
        const customer = await getCustomerById(
            req.businessContext!.businessId,
            String(req.params.id)
        );

        return res.status(200).json({ customer });
    } catch (error: unknown) {
        if (
            error instanceof Error &&
            error.message === "Customer not found"
        ) {
            return res.status(404).json({
                message: error.message,
            });
        }

        console.error("Get customer by id error:", error);
        return res.status(500).json({
            message: "Failed to fetch customer",
        });
    }
};

export const getCustomerPaymentsController = async (
    req: BusinessRequest,
    res: Response
) => {
    try {
        const payments = await getCustomerPayments(
            req.businessContext!.businessId,
            String(req.params.id)
        );

        return res.status(200).json({ payments });
    } catch (error: unknown) {
        if (
            error instanceof Error &&
            error.message === "Customer not found or inactive"
        ) {
            return res.status(404).json({
                message: error.message,
            });
        }

        console.error("Get customer payments error:", error);
        return res.status(500).json({
            message: "Failed to fetch customer payments",
        });
    }
};
