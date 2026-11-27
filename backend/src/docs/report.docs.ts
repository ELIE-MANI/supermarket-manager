
/**
 * @openapi
 * /api/reports/summary:
 *   get:
 *     tags: [Reports]
 *     summary: Retrieve general financial report
 *     description: |
 *       Generates a financial summary for the selected
 *       business and reporting period.
 *
 *       Revenue includes cash, mobile money, and credit sales.
 *       Cost of goods sold is calculated using recorded
 *       sale item costs.
 *
 *       Gross profit = Revenue - Cost of goods sold.
 *       Net profit = Gross profit - Operating expenses.
 *
 *       Both startDate and endDate are inclusive.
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
 *         description: Financial report generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [period, sales, expenses, netProfit]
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
 *                 sales:
 *                   type: object
 *                   required:
 *                     - revenue
 *                     - costOfGoodsSold
 *                     - grossProfit
 *                   properties:
 *                     revenue:
 *                       type: string
 *                       description: Total sales revenue.
 *                       example: "1500000.00"
 *                     costOfGoodsSold:
 *                       type: string
 *                       description: Total cost of products sold.
 *                       example: "1000000.00"
 *                     grossProfit:
 *                       type: string
 *                       description: Revenue minus cost of goods sold.
 *                       example: "500000.00"
 *                 expenses:
 *                   type: object
 *                   required: [total]
 *                   properties:
 *                     total:
 *                       type: string
 *                       description: Total operating expenses.
 *                       example: "150000.00"
 *                 netProfit:
 *                   type: string
 *                   description: Gross profit minus operating expenses.
 *                   example: "350000.00"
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
 *         description: Failed to generate report
 */
export {};
