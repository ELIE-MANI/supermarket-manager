
/**
 * @openapi
 * /api/loans:
 *   get:
 *     tags: [Loans]
 *     summary: Retrieve business loans
 *     description: Returns loans ordered by loan date descending, including remaining balances. Only OWNER and MANAGER can access this endpoint.
 *     responses:
 *       200:
 *         description: Loans retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 loans:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       lender:
 *                         type: string
 *                       amount:
 *                         type: string
 *                       totalPaid:
 *                         type: string
 *                       remainingBalance:
 *                         type: string
 *                       status:
 *                         type: string
 *                         enum: [ACTIVE, PAID]
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       500:
 *         description: Failed to fetch loans
 *
 *   post:
 *     tags: [Loans]
 *     summary: Create a loan
 *     description: Creates a loan with ACTIVE status and zero total paid. Only OWNER and MANAGER can create loans.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [lender, amount, paymentMethod]
 *             properties:
 *               lender:
 *                 type: string
 *                 maxLength: 150
 *                 example: Supplier ABC
 *               amount:
 *                 oneOf:
 *                   - type: number
 *                   - type: string
 *                 example: 250000
 *               paymentMethod:
 *                 type: string
 *                 description: Loan receiving method
 *               dueDate:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-31"
 *               loanDate:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Loan created successfully
 *       400:
 *         description: Invalid loan input
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       500:
 *         description: Failed to create loan
 *
 * /api/loans/payments:
 *   post:
 *     tags: [Loans]
 *     summary: Record a loan repayment
 *     description: |
 *       Records a payment against an existing loan.
 *       The payment must not exceed the remaining balance.
 *       Fully paid loans cannot receive additional payments.
 *       Loan status changes to PAID when the balance reaches zero.
 *       Only OWNER and MANAGER can record repayments.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [loanId, amount, paymentMethod]
 *             properties:
 *               loanId:
 *                 type: string
 *                 format: uuid
 *               amount:
 *                 oneOf:
 *                   - type: number
 *                   - type: string
 *                 example: 50000
 *               paymentMethod:
 *                 type: string
 *                 description: Loan repayment method
 *               paymentDate:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Loan payment recorded successfully
 *       400:
 *         description: Invalid payment, overpayment, or loan already paid
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Loan not found
 *       500:
 *         description: Failed to record loan payment
 *
 * /api/loans/{id}:
 *   get:
 *     tags: [Loans]
 *     summary: Retrieve loan details
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Loan details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 loan:
 *                   type: object
 *                   description: Loan entity
 *                 remainingBalance:
 *                   type: string
 *       400:
 *         description: Invalid loan UUID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Loan not found
 *       500:
 *         description: Failed to fetch loan
 *
 * /api/loans/{id}/payments:
 *   get:
 *     tags: [Loans]
 *     summary: Retrieve loan repayment history
 *     description: Returns payments for the selected loan, ordered by payment date descending.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Loan payments retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 payments:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       amount:
 *                         type: string
 *                       paymentMethod:
 *                         type: string
 *                       paymentDate:
 *                         type: string
 *                         format: date-time
 *                       notes:
 *                         type: string
 *                         nullable: true
 *       400:
 *         description: Invalid loan UUID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Loan not found
 *       500:
 *         description: Failed to fetch loan payments
 */
export {};
