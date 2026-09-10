import {Router} from "express";
import { createCustomerController, getCustomersController } from "../controllers/customer.controller";

const customerRoutes = Router();

customerRoutes.post("/", createCustomerController);
customerRoutes.get("/", getCustomersController);

export default customerRoutes;