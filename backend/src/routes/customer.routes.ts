import {Router} from "express";
import {
    createCustomerController,
    getCustomersController,
    createCustomerPaymentController,
    getCustomerBalanceController,
} from "../controllers/customer.controller";
import { validateUuidParam } from "../utils/validate-uuid";
import { validateBodyUuid } from "../middleware/validate-body-uuid";

const customerRoutes = Router();

customerRoutes.post("/", 
    validateBodyUuid("customerId"),
    createCustomerController);
customerRoutes.get("/", getCustomersController);
customerRoutes.post("/payments",
validateBodyUuid("customerId", { required: true }),
    createCustomerPaymentController);
customerRoutes.get("/:id/balance", 
    validateUuidParam("id"),
    getCustomerBalanceController);

export default customerRoutes;