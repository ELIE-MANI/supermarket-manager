import {Request, Response} from "express";
import { AppDataSource } from "../config/database";
import {
    PaymentMethod,
} from "../entities/Purchase";

import {
    createPurchase,
    CreatePurchaseInput,
} from "../services/purchase.service";
import { getErrorMessage } from "../utils/api-error";


export const createPurchaseController = async(
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const {
            paymentMethod,
            items,
            notes,
        } = req.body;
        
        if(
            paymentMethod !== PaymentMethod.CASH &&
            paymentMethod !== PaymentMethod.MTN_MOMO
        ){
            res.status(400).json({
                message: "Payment method must be either 'CASH' or 'MTN_MOMO'"
            });
            return;
        }

        if(!Array.isArray(items) || items.length === 0){
            res.status(400).json({
                message: "Purchase must contain at least one item"
            });
            return;
        }

        const input: CreatePurchaseInput = {
            paymentMethod,
            items,
            notes,
        };

        const purchase = await createPurchase(AppDataSource, input);
        
        res.status(201).json({
            message: "Purchase created successfully",
            purchase,
        });
    } catch (error: any) {
        console.error("Error creating purchase:", error);

        const message = getErrorMessage(error, "Failed to create purchase") ||
            "An unexpected error occurred";

        res.status(400).json({
            message,
        });
    }
};