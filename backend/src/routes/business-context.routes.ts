
import { Router, Response } from "express";
import { authenticate } from "../middleware/authenticate";
import {
    requireBusinessAccess,
    BusinessRequest,
} from "../middleware/require-business-access";

const router = Router();

router.get(
    "/",
    authenticate,
    requireBusinessAccess,
    (req: BusinessRequest, res: Response) => {
        res.status(200).json({
            message: "Business access granted",
            businessId: req.businessContext?.businessId,
            role: req.businessContext?.role,
        });
    }
);

export default router;
