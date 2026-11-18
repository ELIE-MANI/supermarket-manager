
import { Response } from "express";

import { AppDataSource } from "../config/database";
import { PaymentMethod } from "../entities/Purchase";
import { BusinessRequest } from "../middleware/require-business-access";

import {
    createPurchase,
    CreatePurchaseInput,
    getPurchases,
    getPurchaseById,
} from "../services/purchase.service";

import { getErrorMessage } from "../utils/api-error";

export const createPurchaseController = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;

        const {
            paymentMethod,
            items,
            notes,
        } = req.body ?? {};

        if (
            paymentMethod !== PaymentMethod.CASH &&
            paymentMethod !== PaymentMethod.MTN_MOMO
        ) {
            res.status(400).json({
                message:
                    "Payment method must be either 'CASH' or 'MTN_MOMO'",
            });
            return;
        }

        if (!Array.isArray(items) || items.length === 0) {
            res.status(400).json({
                message: "Purchase must contain at least one item",
            });
            return;
        }

        if (
            notes !== undefined &&
            notes !== null &&
            typeof notes !== "string"
        ) {
            res.status(400).json({
                message: "Notes must be a string",
            });
            return;
        }

        const input: CreatePurchaseInput = {
            paymentMethod,
            items,
            notes: notes ?? undefined,
        };

        const purchase = await createPurchase(
            AppDataSource,
            businessId,
            input
        );

        res.status(201).json({
            message: "Purchase created successfully",
            purchase,
        });
    } catch (error: unknown) {
        const message = getErrorMessage(
            error,
            "Failed to create purchase"
        );

        if (error instanceof Error && error.name === "PurchaseValidationError") {
            res.status(400).json({ message });
            return;
        }

        if (error instanceof Error && error.name === "PurchaseProductNotFoundError") {
            res.status(404).json({ message });
            return;
        }

        console.error("Error creating purchase:", error);

        res.status(500).json({
            message: "Failed to create purchase",
        });
    }
};

export const getPurchasesController = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;

        const purchases = await getPurchases(
            AppDataSource,
            businessId
        );

        res.status(200).json(purchases);
    } catch (error: unknown) {
        console.error("Error retrieving purchases:", error);

        res.status(500).json({
            message: "Failed to retrieve purchases",
        });
    }
};

export const getPurchaseByIdController = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;
        const id = String(req.params.id);

        const purchase = await getPurchaseById(
            AppDataSource,
            businessId,
            id
        );

        if (!purchase) {
            res.status(404).json({
                message: "Purchase not found",
            });
            return;
        }

        res.status(200).json(purchase);
    } catch (error: unknown) {
        console.error("Error retrieving purchase:", error);

        res.status(500).json({
            message: "Failed to retrieve purchase",
        });
    }
};
