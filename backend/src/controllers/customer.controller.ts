import {Request, Response} from "express";

import{createCustomer,
    getCustomers,
} from "../services/customer.service"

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