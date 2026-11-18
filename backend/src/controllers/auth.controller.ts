
import { Request, Response } from "express";
import { AuthService } from "../services/auth.service";

export class AuthController {
    static async login(req: Request, res: Response): Promise<void> {
        try {
            const { email, password } = req.body ?? {};

            if (
                typeof email !== "string" ||
                typeof password !== "string" ||
                !email.trim() ||
                !password
            ) {
                res.status(400).json({
                    message: "Email and password are required",
                });
                return;
            }

            const result = await AuthService.login(email, password);

            res.status(200).json(result);
        } catch (error) {
            if (
                error instanceof Error &&
                error.message === "INVALID_CREDENTIALS"
            ) {
                res.status(401).json({
                    message: "Invalid email or password",
                });
                return;
            }

            console.error("Login error:", error);

            res.status(500).json({
                message: "Unable to log in",
            });
        }
    }
}
