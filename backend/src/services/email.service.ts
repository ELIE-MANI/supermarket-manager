import { Resend } from "resend";
import { AUTH_CONFIG } from "../utils/auth.utils";

export class EmailService {
    static async sendVerificationCode(
        email: string,
        otp: string
    ): Promise<void> {
        const apiKey = process.env.RESEND_API_KEY;
        const from = process.env.EMAIL_FROM;

        if (!apiKey || !from) {
            throw new Error(
                "Email service is not configured"
            );
        }

        if (!/^\d{6}$/.test(otp)) {
            throw new Error("Invalid verification code");
        }

        const resend = new Resend(apiKey);

        const { error } = await resend.emails.send({
            from,
            to: [email],

            subject: "Your Supermarket Manager verification code",

            text: `
Your Supermarket Manager verification code is ${otp}.

This code expires in ${AUTH_CONFIG.otpExpiresMinutes} minutes.

If you did not request this code, you can ignore this email.

Supermarket Manager
            `.trim(),

            html: `
                <div style="
                    background-color: #f3f4f6;
                    padding: 32px 16px;
                    font-family: Arial, sans-serif;
                ">
                    <div style="
                        max-width: 480px;
                        margin: 0 auto;
                        background-color: #ffffff;
                        border-radius: 12px;
                        padding: 32px;
                    ">
                        <h2 style="
                            color: #111827;
                            margin-top: 0;
                        ">
                            Supermarket Manager
                        </h2>

                        <h3 style="color: #374151;">
                            Verify your identity
                        </h3>

                        <p style="
                            color: #4b5563;
                            line-height: 1.6;
                        ">
                            Use the verification code below
                            to securely sign in to your account.
                        </p>

                        <div style="
                            background-color: #f3f4f6;
                            padding: 24px;
                            text-align: center;
                            border-radius: 8px;
                            margin: 24px 0;
                        ">
                            <span style="
                                font-size: 36px;
                                font-weight: bold;
                                letter-spacing: 8px;
                                color: #111827;
                            ">
                                ${otp}
                            </span>
                        </div>

                        <p style="color: #4b5563;">
                            This code expires in
                            ${AUTH_CONFIG.otpExpiresMinutes}
                            minutes.
                        </p>

                        <p style="
                            color: #6b7280;
                            font-size: 13px;
                        ">
                            If you did not request this code,
                            you can ignore this email.
                            Never share your verification
                            code with anyone.
                        </p>

                        <hr style="
                            border: 0;
                            border-top: 1px solid #e5e7eb;
                            margin: 24px 0;
                        " />

                        <p style="
                            color: #9ca3af;
                            font-size: 12px;
                            text-align: center;
                        ">
                            Supermarket Manager
                            | Secure Authentication
                        </p>
                    </div>
                </div>
            `,
        });

        if (error) {
            console.error(
                "Verification email delivery failed:",
                error.name
            );

            throw new Error("EMAIL_DELIVERY_FAILED");
        }
    }
}