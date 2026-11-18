
import { Router, Response } from "express";
import {
    authenticate,
    AuthenticatedRequest,
} from "../middleware/authenticate";

const router = Router();

router.get(
    "/",
    authenticate,
    (req: AuthenticatedRequest, res: Response) => {
        res.status(200).json({
            message: "Authenticated successfully",
            userId: req.auth?.userId,
        });
    }
);

export default router;
