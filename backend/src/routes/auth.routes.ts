import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { authenticate } from "../middleware/authenticate";

import {
    loginLimiter,
    otpLimiter,
    refreshLimiter,
    requireTrustedOrigin,
} from "../middleware/auth-security";

const router = Router();


/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Authenticate a user
 *     description: Authenticate using email and password.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: owner@example.test
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Authentication successful
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Invalid credentials
 */
router.post(
    "/login",
    loginLimiter,
    AuthController.login
);

router.post(
    "/verify-otp",
    requireTrustedOrigin,
    otpLimiter,
    AuthController.verifyOTP
);

router.post(
    "/refresh",
    requireTrustedOrigin,
    refreshLimiter,
    AuthController.refresh
);

router.post(
    "/resend-otp",
    requireTrustedOrigin,
    otpLimiter,
    AuthController.resendOTP
);

router.post(
    "/logout",
    requireTrustedOrigin,
    authenticate,
    AuthController.logout
);

router.post(
    "/logout-all",
    requireTrustedOrigin,
    authenticate,
    AuthController.logoutAll
);


export default router;