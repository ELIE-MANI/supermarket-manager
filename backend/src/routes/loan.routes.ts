import { Router } from "express";

import {
    createLoanController,
    getLoansController,
    getLoanByIdController,
    createLoanPaymentController,
    getLoanPaymentsController
} from "../controllers/loan.controller";

import { validateUuidParam } from "../utils/validate-uuid";

const loanRoutes = Router();

loanRoutes.post("/", createLoanController);

loanRoutes.get("/", getLoansController);

loanRoutes.get(
    "/:id/payments",
    validateUuidParam("id"),
    getLoanPaymentsController
);

loanRoutes.get(
    "/:id",
    validateUuidParam("id"),
    getLoanByIdController
);

loanRoutes.post(
    "/payments",
    createLoanPaymentController
);

export default loanRoutes;