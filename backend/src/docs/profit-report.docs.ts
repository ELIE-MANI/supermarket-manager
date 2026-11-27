
/**
 * @openapi
 * /api/reports/profit:
 *   get:
 *     tags: [Reports]
 *     summary: Retrieve business profitability report
 *     description: |
 *       Generates a profitability report for the selected
 *       business within the specified reporting period.
 *
 *       Includes revenue, cost of goods sold, gross profit,
 *       gross profit margin, operating expenses, net profit,
 *       and net profit margin.
 *
 *       Gross profit = Revenue - Cost of goods sold.
 *       Net profit = Gross profit - Operating expenses.
 *
 *       Profit margins are expressed as percentage values
 *       and returned as decimal strings with two digits
 *       after the decimal point.
 *
 *       If revenue is zero, both profit margins are 0.00.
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
 *         description: Profitability report generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - period
 *                 - revenue
 *                 - costOfGoodsSold
 *                 - grossProfit
 *                 - grossProfitMargin
 *                 - operatingExpenses
 *                 - netProfit
 *                 - netProfitMargin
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
 *                 revenue:
 *                   type: object
 *                   required: [total]
 *                   properties:
 *                     total:
 *                       type: string
 *                       description: Total sales revenue.
 *                       example: "1500000.00"
 *                 costOfGoodsSold:
 *                   type: string
 *                   description: Total cost of products sold.
 *                   example: "1000000.00"
 *                 grossProfit:
 *                   type: string
 *                   description: Revenue minus cost of goods sold.
 *                   example: "500000.00"
 *                 grossProfitMargin:
 *                   type: string
 *                   description: Gross profit as a percentage of revenue.
 *                   example: "33.33"
 *                 operatingExpenses:
 *                   type: string
 *                   description: Total operating expenses.
 *                   example: "150000.00"
 *                 netProfit:
 *                   type: string
 *                   description: Gross profit minus operating expenses.
 *                   example: "350000.00"
 *                 netProfitMargin:
 *                   type: string
 *                   description: Net profit as a percentage of revenue.
 *                   example: "23.33"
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
 *         description: Failed to generate profit report
 */
export {};
