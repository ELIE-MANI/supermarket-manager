
/**
 * @openapi
 * /api/reports/sales:
 *   get:
 *     tags: [Reports]
 *     summary: Retrieve sales performance report
 *     description: |
 *       Generates a sales report for the selected business
 *       within the specified date range.
 *
 *       Includes total revenue, number of sales, revenue
 *       by payment method, and product-level performance.
 *
 *       Revenue includes cash, MTN Mobile Money, and
 *       credit sales.
 *
 *       Products are sorted by quantity sold in
 *       descending order.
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
 *         description: Sales report generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [period, summary, products]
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
 *                     - totalRevenue
 *                     - numberOfSales
 *                     - cashSales
 *                     - mtnMomoSales
 *                     - creditSales
 *                   properties:
 *                     totalRevenue:
 *                       type: string
 *                       description: Total revenue from all payment methods.
 *                       example: "1500000.00"
 *                     numberOfSales:
 *                       type: integer
 *                       description: Number of sales transactions.
 *                       example: 125
 *                     cashSales:
 *                       type: string
 *                       description: Revenue from cash sales.
 *                       example: "600000.00"
 *                     mtnMomoSales:
 *                       type: string
 *                       description: Revenue from MTN Mobile Money sales.
 *                       example: "700000.00"
 *                     creditSales:
 *                       type: string
 *                       description: Revenue from credit sales.
 *                       example: "200000.00"
 *                 products:
 *                   type: array
 *                   description: |
 *                     Product sales performance sorted by
 *                     quantity sold in descending order.
 *                   items:
 *                     type: object
 *                     required:
 *                       - productId
 *                       - productName
 *                       - quantitySold
 *                       - revenue
 *                       - costOfGoodsSold
 *                       - grossProfit
 *                     properties:
 *                       productId:
 *                         type: string
 *                         format: uuid
 *                       productName:
 *                         type: string
 *                         example: Bread
 *                       quantitySold:
 *                         type: integer
 *                         example: 150
 *                       revenue:
 *                         type: string
 *                         example: "240000.00"
 *                       costOfGoodsSold:
 *                         type: string
 *                         example: "210000.00"
 *                       grossProfit:
 *                         type: string
 *                         description: Product revenue minus cost of goods sold.
 *                         example: "30000.00"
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
 *         description: Failed to generate sales report
 */
export {};
