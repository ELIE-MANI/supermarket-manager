import {Request, Response} from "express";
import {
    createSale,
    CreateSaleInput,
    getSales,
    getSaleById,
}  from "../services/sale.service";  
import { SalePaymentMethod } from "../entities/Sale";
import { getErrorMessage } from "../utils/api-error";

export const createSaleController = async(
    req: Request,
    res: Response
) => {
    try {
       const {
        paymentMethod,
        customerId,
        items,
        notes,
       } = req.body;

      if(!paymentMethod) {
        return res.status(400).json({
            message: "Payment method is required"
        });
      } 

      if(
        !Object.values(SalePaymentMethod).includes(paymentMethod)
      ){
        return res.status(400).json({
        message:"Payment method must be either 'CASH', 'MTN_MOMO' or 'CREDIT'"        });
      }

      if(!Array.isArray(items) || items.length === 0){
        return res.status(400).json({
            message: "Sale must contain at least one item"
        });
      }


      const saleInput: CreateSaleInput = {
        paymentMethod,
        customerId,
        items,
        notes,
      };

      const sale = await createSale(saleInput);

      return res.status(201).json({
        message: "Sale created successfully",
        sale,
      });

   } catch (error) {
    console.error("Error creating sale:", error);

    const message = getErrorMessage(
        error,
        "Failed to create sale"
    );

    if (
        message === "Sale must contain at least one item" ||
        message === "Customer is required for credit sales" ||
        message === "Customer not found or inactive" ||
        message.startsWith("Product with id") ||
        message.startsWith("Insufficient stock") ||
        message.startsWith("Invalid selling price") ||
        message.startsWith("Invalid buying price")
    ) {
        return res.status(400).json({
            message,
        });
    }

    return res.status(500).json({
        message: "An unexpected error occurred",
    });
}
}

export const getSalesController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const sales = await getSales();

        res.status(200).json(sales);
    } catch (error) {
        console.error("Error retrieving sales:", error);

        const message = getErrorMessage(
            error,
            "Failed to retrieve sales"
        );

        res.status(500).json({
            message,
        });
    }
};

export const getSaleByIdController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const sale = await getSaleById(
            req.params.id as string
        );

        res.status(200).json(sale);
    } catch (error) {
        console.error(
            "Error retrieving sale:",
            error
        );

        const message = getErrorMessage(
            error,
            "Failed to retrieve sale"
        );

        if (message === "Sale not found") {
            res.status(404).json({
                message,
            });

            return;
        }

        res.status(500).json({
            message:
                "An unexpected error occurred",
        });
    }
};