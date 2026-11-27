
/**
 * @openapi
 * /api/reports/expenses:
 *   get:
 *     tags: [Reports]
 *     summary: Retrieve expense report
 *     description: |
 *       Generates a detailed expense report for the selected
 *       business within the specified date range.
 *
 *       Includes total expenses, transaction count, expenses
 *       by payment method, expenses grouped by category,
 *       and individual expense records.
 *
 *       Categories are ordered by total expense amount
 *       in descending order. Individual expenses are
 *       ordered by expense date in descending order.
 *
 *       Both dates are inclusive.
 *       Only OWNER and MANAGER can access this report.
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
 *         description: Expense report generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [period, summary, categories, expenses]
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
 *                 summary:
 *                   type: object
 *                   required:
 *                     - totalExpenses
 *                     - numberOfExpenses
 *                     - cashExpenses
 *                     - mtnMomoExpenses
 *                   properties:
 *                     totalExpenses:
 *                       type: string
 *                       description: Total expense amount.
 *                       example: "350000.00"
 *                     numberOfExpenses:
 *                       type: integer
 *                       description: Number of expense records.
 *                       example: 42
 *                     cashExpenses:
 *                       type: string
 *                       description: Total expenses paid in cash.
 *                       example: "200000.00"
 *                     mtnMomoExpenses:
 *                       type: string
 *                       description: Total expenses paid using MTN Mobile Money.
 *                       example: "150000.00"
 *                 categories:
 *                   type: array
 *                   description: |
 *                     Expense totals grouped by category,
 *                     ordered from highest to lowest amount.
 *                   items:
 *                     type: object
 *                     required: [category, total]
 *                     properties:
 *                       category:
 *                         type: string
 *                         example: Transport
 *                       total:
 *                         type: string
 *                         example: "80000.00"
 *                 expenses:
 *                   type: array
 *                   description: |
 *                     Individual expense records ordered
 *                     by expense date, newest first.
 *                   items:
 *                     type: object
 *                     required:
 *                       - id
 *                       - category
 *                       - amount
 *                       - paymentMethod
 *                       - expenseDate
 *                       - notes
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       category:
 *                         type: string
 *                         example: Electricity
 *                       amount:
 *                         type: string
 *                         example: "20000.00"
 *                       paymentMethod:
 *                         type: string
 *                         enum: [CASH, MTN_MOMO]
 *                         example: CASH
 *                       expenseDate:
 *                         type: string
 *                         format: date-time
 *                         example: "2026-11-15T10:30:00.000Z"
 *                       notes:
 *                         type: string
 *                         nullable: true
 *                         example: Monthly electricity payment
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
 *         description: Failed to generate expense report
 */
export {};
