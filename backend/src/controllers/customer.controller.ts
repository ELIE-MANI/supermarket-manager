import {Request, Response} from "express";

import{createCustomer,
    getCustomers,
} from "../services/customer.service"

import {
    createCustomerPayment,
    getCustomerBalance,
} from "../services/customer-payment.service";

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
            message: error instanceof 
            Error ? error.message : "Failed to create customer"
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
            message: error instanceof 
            Error ? error.message : "Failed to fetch customers"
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
            message:
                error instanceof Error
                    ? error.message
                    : "Failed to record customer payment",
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

        return res.status(400).json({
            message:
                error instanceof Error
                    ? error.message
                    : "Failed to get customer balance",
        });
    }
};