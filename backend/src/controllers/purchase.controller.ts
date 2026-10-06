import {Request, Response} from "express";
import { AppDataSource } from "../config/database";
import {
    PaymentMethod,
} from "../entities/Purchase";

import {
    createPurchase,
    CreatePurchaseInput,
    getPurchases,
    getPurchaseById,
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

export const getPurchasesController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const purchases = await getPurchases(AppDataSource);

        res.status(200).json(purchases);
    } catch (error) {
        console.error("Error retrieving purchases:", error);

        const message =
            getErrorMessage(
                error,
                "Failed to retrieve purchases"
            ) || "An unexpected error occurred";

        res.status(500).json({
            message,
        });
    }
};

export const getPurchaseByIdController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;

        const purchase = await getPurchaseById(
            AppDataSource,
            id as string
        );

        res.status(200).json(purchase);
    } catch (error) {
        console.error("Error retrieving purchase:", error);

        const message =
            getErrorMessage(
                error,
                "Failed to retrieve purchase"
            ) || "An unexpected error occurred";

        if (message === "Purchase not found") {
            res.status(404).json({
                message,
            });
            return;
        }

        res.status(500).json({
            message,
        });
    }
};