
import { Router } from "express";

import {
    createCustomerController,
    getCustomersController,
    createCustomerPaymentController,
    getCustomerBalanceController,
    getCustomerByIdController,
    getCustomerPaymentsController,
} from "../controllers/customer.controller";

import { validateUuidParam } from "../utils/validate-uuid";
import { validateBodyUuid } from "../middleware/validate-body-uuid";
import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const customerRoutes = Router();

customerRoutes.use(authenticate);
customerRoutes.use(requireBusinessAccess);

customerRoutes.post("/", createCustomerController);
customerRoutes.get("/", getCustomersController);

customerRoutes.post(
    "/payments",
    validateBodyUuid("customerId", { required: true }),
    createCustomerPaymentController
);

customerRoutes.get(
    "/:id/payments",
    validateUuidParam("id"),
    getCustomerPaymentsController
);

customerRoutes.get(
    "/:id/balance",
    validateUuidParam("id"),
    getCustomerBalanceController
);

customerRoutes.get(
    "/:id",
    validateUuidParam("id"),
    getCustomerByIdController
);

export default customerRoutes;
