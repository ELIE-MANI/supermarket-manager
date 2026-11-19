
import { Router } from "express";
import { requireRole } from "../middleware/require-role";
import { ROLES } from "../config/permissions";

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
loanRoutes.use(requireRole(...ROLES.MANAGEMENT));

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
