import { Router } from "express";

import {
    createLoanController,
    getLoansController,
    getLoanByIdController,
    createLoanPaymentController,
} from "../controllers/loan.controller";
import { validateUuidParam } from "../utils/validate-uuid";
import { validateBodyUuid } from "../middleware/validate-body-uuid";

const loanRoutes = Router();

loanRoutes.post("/", 
    validateBodyUuid("customerId", { required: true }),
    createLoanController);

loanRoutes.get("/", getLoansController);

loanRoutes.get("/:id", 
    validateUuidParam("id"),
    getLoanByIdController);

loanRoutes.post(
    "/payments",
    createLoanPaymentController
);

export default loanRoutes;