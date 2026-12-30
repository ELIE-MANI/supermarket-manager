
import { Response, NextFunction } from "express";
import { validate as isUuid } from "uuid";
import { AppDataSource } from "../config/database";
import {
    BusinessMembership,
    BusinessRole,
} from "../entities/BusinessMembership";
import { AuthenticatedRequest } from "./authenticate";

export interface BusinessRequest extends AuthenticatedRequest {
    businessContext?: {
        businessId: string;
        role: BusinessRole;
    };
}

export async function requireBusinessAccess(
    req: BusinessRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const businessId = req.headers["x-business-id"];

        if (typeof businessId !== "string" || !isUuid(businessId)) {
            res.status(400).json({
                message: "Valid X-Business-Id header is required",
            });
            return;
        }

        if (!req.auth?.userId) {
            res.status(401).json({
                message: "Authentication required",
            });
            return;
        }

        const membership = await AppDataSource
            .getRepository(BusinessMembership)
            .findOne({
                where: {
                    userId: req.auth.userId,
                    businessId,
                    isActive: true,
                },
                relations: {
                    business: true,
                },
            });

        if (!membership || membership.business.status !== "ACTIVE") {
            res.status(403).json({
                message: "You do not have access to this business",
            });
            return;
        }
                if (
            process.env.OWNER_ONLY_MODE === "true" &&
            membership.role !== BusinessRole.OWNER
        ) {
            res.status(403).json({
                message: "Business access is currently restricted to owners.",
                code: "OWNER_ACCESS_REQUIRED",
            });

            return;
        }

        req.businessContext = {
            businessId: membership.businessId,
            role: membership.role,
        };

        next();
    } catch (error) {
        console.error("Business access error:", error);

        res.status(500).json({
            message: "Unable to verify business access",
        });
    }
}
