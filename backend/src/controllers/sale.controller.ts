import {Request, Response} from "express";
import {
    createSale,
    CreateSaleInput,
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
            message: "Payment method must be either 'CASH','MTN_MOMO' or 'CREDIT"
        });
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

    }catch (error: any) {
        console.error("Error creating sale:", error);

        return res.status(400).json({
            message: getErrorMessage(error, "Failed to create sale")
        });
    }
}