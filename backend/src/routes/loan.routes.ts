import { Router } from "express";

import {
    createLoanController,
    getLoansController,
    getLoanByIdController,
    createLoanPaymentController,
} from "../controllers/loan.controller";

const loanRoutes = Router();

loanRoutes.post("/", createLoanController);

loanRoutes.get("/", getLoansController);

loanRoutes.get("/:id", getLoanByIdController);

loanRoutes.post(
    "/payments",
    createLoanPaymentController
);

export default loanRoutes;