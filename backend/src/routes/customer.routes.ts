import {Router} from "express";
import {
    createCustomerController,
    getCustomersController,
    createCustomerPaymentController,
    getCustomerBalanceController,
} from "../controllers/customer.controller";

const customerRoutes = Router();

customerRoutes.post("/", createCustomerController);
customerRoutes.get("/", getCustomersController);
customerRoutes.post("/payments", createCustomerPaymentController);
customerRoutes.get("/:id/balance", getCustomerBalanceController);

export default customerRoutes;