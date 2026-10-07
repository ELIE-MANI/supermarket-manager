import {Request, Response} from "express";

import{createCustomer,
    getCustomers,
    getCustomerById,
} from "../services/customer.service"

import {
    createCustomerPayment,
    getCustomerBalance,
    getCustomerPayments,
} from "../services/customer-payment.service";
import { getErrorMessage } from "../utils/api-error";

export const createCustomerController = async(
    req:Request,
    res:Response
) => {
    try{
        const customer = await createCustomer(req.body);

        return res.status(201).json({
            message:"Customer created successfully",
            customer,
        });
    }catch (error:any){
        console.error("Error creating customer:", error);

        return res.status(400).json({
            message: getErrorMessage(error, "Failed to create customer")
        });
    }
};

export const getCustomersController = async(
    _req:Request,
    res:Response
) => {
    try{
        const customers = await getCustomers();

        return res.status(200).json({customers});
    }catch (error:any){
        console.error("Error fetching customers:", error);

        return res.status(500).json({
            message: getErrorMessage(error, "Failed to fetch customers")
        });
    }
};

export const createCustomerPaymentController = async (
    req: Request,
    res: Response
) => {
    try {
        const payment =
            await createCustomerPayment(req.body);

        return res.status(201).json({
            message: "Customer payment recorded successfully",
            payment,
        });
    } catch (error) {
        console.error(
            "Create customer payment error:",
            error
        );

        return res.status(400).json({
            message: getErrorMessage(error, "Failed to record customer payment"),
        });
    }
};

export const getCustomerBalanceController = async (
    req: Request,
    res: Response
) => {
    try {
        const { id } = req.params;
        const customerId = Array.isArray(id) ? id[0] : id;

        if (!customerId) {
            throw new Error("Customer id is required");
        }

        const balance =
            await getCustomerBalance(customerId);

        return res.status(200).json(balance);
    } catch (error) {
        console.error(
            "Get customer balance error:",
            error
        );

        return res.status(404).json({
            message: getErrorMessage(error, "Failed to get customer balance"),
        });
    }
};

export const getCustomerByIdController = async (
    req: Request,
    res: Response
) => {
    try {
        const { id } = req.params;
        const customerId = Array.isArray(id) ? id[0] : id;

        if (!customerId) {
            throw new Error("Customer id is required");
        }

        const customer = await getCustomerById(customerId);

        return res.status(200).json({
            customer,
        });
    } catch (error) {
        console.error("Get customer by id error:", error);

        const message = getErrorMessage(
            error,
            "Failed to fetch customer"
        );

        if (message === "Customer not found") {
            return res.status(404).json({ message });
        }

        return res.status(500).json({ message });
    }
};

export const getCustomerPaymentsController = async (
    req: Request,
    res: Response
) => {
    try {
        const { id } = req.params;
        const customerId = Array.isArray(id) ? id[0] : id;

        if (!customerId) {
            throw new Error("Customer id is required");
        }

        const payments = await getCustomerPayments(customerId);

        return res.status(200).json({
            payments,
        });
    } catch (error) {
        console.error(
            "Get customer payments error:",
            error
        );

        const message = getErrorMessage(
            error,
            "Failed to fetch customer payments"
        );

        if (message === "Customer not found or inactive") {
            return res.status(404).json({ message });
        }

        return res.status(500).json({ message });
    }
};