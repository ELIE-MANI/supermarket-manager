
import { Router } from "express";

import {
    createLoanController,
    getLoansController,
    getLoanByIdController,
    createLoanPaymentController,
    getLoanPaymentsController,
} from "../controllers/loan.controller";

import { validateUuidParam } from "../utils/validate-uuid";
import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const loanRoutes = Router();

loanRoutes.use(authenticate);
loanRoutes.use(requireBusinessAccess);

loanRoutes.post("/", createLoanController);
loanRoutes.get("/", getLoansController);

loanRoutes.post("/payments", createLoanPaymentController);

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

export default loanRoutes;
