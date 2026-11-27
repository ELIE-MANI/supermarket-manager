
/**
 * @openapi
 * /api/dashboard/summary:
 *   get:
 *     tags: [Dashboard]
 *     summary: Retrieve business dashboard summary
 *     description: |
 *       Returns financial, sales, credit, and stock metrics
 *       for the selected business.
 *       Requires authentication and business access.
 *       Both startDate and endDate are required.
 *     parameters:
 *       - in: query
 *         name: startDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-11-01"
 *       - in: query
 *         name: endDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-11-30"
 *     responses:
 *       200:
 *         description: Dashboard summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 period:
 *                   type: object
 *                   properties:
 *                     startDate:
 *                       type: string
 *                     endDate:
 *                       type: string
 *                 sales:
 *                   type: object
 *                   properties:
 *                     revenue:
 *                       type: string
 *                     costOfGoodsSold:
 *                       type: string
 *                     grossProfit:
 *                       type: string
 *                     numberOfSales:
 *                       type: integer
 *                 expenses:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: string
 *                 netProfit:
 *                   type: string
 *                 cash:
 *                   type: object
 *                   properties:
 *                     totalIn:
 *                       type: string
 *                     totalOut:
 *                       type: string
 *                     netMovement:
 *                       type: string
 *                 mtnMomo:
 *                   type: object
 *                   properties:
 *                     totalIn:
 *                       type: string
 *                     totalOut:
 *                       type: string
 *                     netMovement:
 *                       type: string
 *                 credit:
 *                   type: object
 *                   properties:
 *                     periodCreditSales:
 *                       type: string
 *                     periodCustomerPayments:
 *                       type: string
 *                     outstandingBalance:
 *                       type: string
 *                 stock:
 *                   type: object
 *                   properties:
 *                     totalProducts:
 *                       type: integer
 *                     lowStockProducts:
 *                       type: integer
 *                     outOfStockProducts:
 *                       type: integer
 *                     totalStockUnits:
 *                       type: integer
 *                     stockValue:
 *                       type: string
 *                 recentSales:
 *                   type: array
 *                   description: Up to five recent sales
 *                   items:
 *                     type: object
 *                     description: Sale entity with customer relation
 *                 dailyPerformance:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date
 *                       revenue:
 *                         type: string
 *                       costOfGoodsSold:
 *                         type: string
 *                       grossProfit:
 *                         type: string
 *                 topSellingProducts:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       productId:
 *                         type: string
 *                         format: uuid
 *                       productName:
 *                         type: string
 *                       quantitySold:
 *                         type: integer
 *                       revenue:
 *                         type: string
 *                       costOfGoodsSold:
 *                         type: string
 *                       grossProfit:
 *                         type: string
 *                 stockAlerts:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       productId:
 *                         type: string
 *                         format: uuid
 *                       productName:
 *                         type: string
 *                       sku:
 *                         type: string
 *                       currentStock:
 *                         type: integer
 *                       minimumStock:
 *                         type: integer
 *                       suggestedReorderQuantity:
 *                         type: integer
 *                       status:
 *                         type: string
 *                         enum: [LOW_STOCK, OUT_OF_STOCK]
 *       400:
 *         description: Missing or invalid date parameters
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 *       500:
 *         description: Failed to generate dashboard summary
 */
export {};
