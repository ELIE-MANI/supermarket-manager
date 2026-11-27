
/**
 * @openapi
 * /api/reports/stock-movement:
 *   get:
 *     tags: [Reports]
 *     summary: Retrieve stock movement report
 *     description: |
 *       Generates a stock movement report for the selected
 *       business within the specified date range.
 *
 *       Includes quantities purchased, sold, adjusted in,
 *       and adjusted out for each active product.
 *
 *       Net movement is calculated as purchases minus
 *       sales plus adjustments in minus adjustments out.
 *
 *       Current stock represents the all-time stock balance
 *       and is not restricted to the reporting period.
 *
 *       Products are ordered alphabetically by name.
 *       Both dates are inclusive.
 *
 *       Requires authentication and business access.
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
 *         description: Stock movement report generated successfully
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
 *                     - totalPurchases
 *                     - totalSales
 *                     - totalAdjustmentsIn
 *                     - totalAdjustmentsOut
 *                     - netMovement
 *                   properties:
 *                     totalPurchases:
 *                       type: number
 *                       description: Total units purchased during the period.
 *                       example: 500
 *                     totalSales:
 *                       type: number
 *                       description: Total units sold during the period.
 *                       example: 320
 *                     totalAdjustmentsIn:
 *                       type: number
 *                       description: Total units added through stock adjustments.
 *                       example: 20
 *                     totalAdjustmentsOut:
 *                       type: number
 *                       description: Total units removed through stock adjustments.
 *                       example: 10
 *                     netMovement:
 *                       type: number
 *                       description: Net change in stock during the period.
 *                       example: 190
 *                 products:
 *                   type: array
 *                   description: |
 *                     Stock movements for active products,
 *                     ordered alphabetically by product name.
 *                   items:
 *                     type: object
 *                     required:
 *                       - productId
 *                       - productName
 *                       - sku
 *                       - purchases
 *                       - sales
 *                       - adjustmentsIn
 *                       - adjustmentsOut
 *                       - netMovement
 *                       - currentStock
 *                     properties:
 *                       productId:
 *                         type: string
 *                         format: uuid
 *                       productName:
 *                         type: string
 *                         example: Bread
 *                       sku:
 *                         type: string
 *                         example: BRD-001
 *                       purchases:
 *                         type: number
 *                         description: Units purchased during the period.
 *                         example: 100
 *                       sales:
 *                         type: number
 *                         description: Units sold during the period.
 *                         example: 70
 *                       adjustmentsIn:
 *                         type: number
 *                         description: Units added through adjustments.
 *                         example: 5
 *                       adjustmentsOut:
 *                         type: number
 *                         description: Units removed through adjustments.
 *                         example: 2
 *                       netMovement:
 *                         type: number
 *                         description: Net stock movement during the period.
 *                         example: 33
 *                       currentStock:
 *                         type: number
 *                         description: All-time stock balance for the product.
 *                         example: 83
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
 *         description: Business access denied
 *       500:
 *         description: Failed to generate stock movement report
 */
export {};
