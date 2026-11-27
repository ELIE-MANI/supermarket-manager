
/**
 * @openapi
 * /api/cash-flow/summary:
 *   get:
 *     tags: [Cash Flow]
 *     summary: Retrieve business cash flow summary
 *     description: |
 *       Returns cash and MTN Mobile Money movements for the
 *       selected business within the specified date range.
 *
 *       Includes sales, customer payments, loans received,
 *       purchases, expenses, and loan repayments.
 *
 *       Both dates are inclusive and must use YYYY-MM-DD.
 *       Requires authentication, business access, and
 *       management permissions.
 *     parameters:
 *       - in: query
 *         name: startDate
 *         required: true
 *         description: First date of the reporting period.
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-11-01"
 *       - in: query
 *         name: endDate
 *         required: true
 *         description: Last date of the reporting period.
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-11-30"
 *     responses:
 *       200:
 *         description: Cash flow summary generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [period, cash, mtnMomo]
 *               properties:
 *                 period:
 *                   type: object
 *                   required: [startDate, endDate]
 *                   properties:
 *                     startDate:
 *                       type: string
 *                       format: date
 *                     endDate:
 *                       type: string
 *                       format: date
 *                 cash:
 *                   $ref: '#/components/schemas/PaymentMovement'
 *                 mtnMomo:
 *                   $ref: '#/components/schemas/PaymentMovement'
 *       400:
 *         description: Missing or invalid date parameters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             examples:
 *               missingDates:
 *                 value:
 *                   message: startDate and endDate are required
 *               invalidFormat:
 *                 value:
 *                   message: Dates must use YYYY-MM-DD format
 *               invalidRange:
 *                 value:
 *                   message: Start date cannot be after end date
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions or business access denied
 *       500:
 *         description: Failed to generate cash flow summary
 *
 * components:
 *   schemas:
 *     PaymentMovement:
 *       type: object
 *       description: |
 *         Financial movements for a single payment method.
 *         All monetary amounts are decimal strings with
 *         two fractional digits.
 *       required:
 *         - sales
 *         - customerPayments
 *         - loansReceived
 *         - purchases
 *         - expenses
 *         - loanPayments
 *         - totalIn
 *         - totalOut
 *         - netMovement
 *       properties:
 *         sales:
 *           type: string
 *           example: "150000.00"
 *         customerPayments:
 *           type: string
 *           example: "20000.00"
 *         loansReceived:
 *           type: string
 *           example: "100000.00"
 *         purchases:
 *           type: string
 *           example: "80000.00"
 *         expenses:
 *           type: string
 *           example: "30000.00"
 *         loanPayments:
 *           type: string
 *           example: "10000.00"
 *         totalIn:
 *           type: string
 *           description: Sales plus customer payments plus loans received.
 *           example: "270000.00"
 *         totalOut:
 *           type: string
 *           description: Purchases plus expenses plus loan payments.
 *           example: "120000.00"
 *         netMovement:
 *           type: string
 *           description: Total inflows minus total outflows.
 *           example: "150000.00"
 */
export {};
