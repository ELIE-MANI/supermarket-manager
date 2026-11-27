
/**
 * @openapi
 * /api/reports/stock:
 *   get:
 *     tags: [Reports]
 *     summary: Retrieve stock valuation and availability report
 *     description: |
 *       Generates a current inventory report for the
 *       selected business.
 *
 *       Includes active products, stock quantities,
 *       stock valuation, potential revenue, potential
 *       gross profit, and stock availability status.
 *
 *       Stock quantities are calculated from recorded
 *       stock movements.
 *
 *       Potential revenue assumes all current stock
 *       is sold at the recorded selling price.
 *
 *       Products are ordered alphabetically by name.
 *       No date parameters are required.
 *
 *       Requires authentication and business access.
 *     responses:
 *       200:
 *         description: Stock report generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [summary, products]
 *               properties:
 *                 summary:
 *                   type: object
 *                   required:
 *                     - totalProducts
 *                     - totalStockUnits
 *                     - totalStockValue
 *                     - potentialRevenue
 *                     - potentialGrossProfit
 *                     - lowStockProducts
 *                     - outOfStockProducts
 *                   properties:
 *                     totalProducts:
 *                       type: integer
 *                       description: Number of active products.
 *                       example: 100
 *                     totalStockUnits:
 *                       type: integer
 *                       description: Total stock units across active products.
 *                       example: 1250
 *                     totalStockValue:
 *                       type: string
 *                       description: Total stock valued at buying prices.
 *                       example: "2500000.00"
 *                     potentialRevenue:
 *                       type: string
 *                       description: Potential revenue if all stock is sold.
 *                       example: "3200000.00"
 *                     potentialGrossProfit:
 *                       type: string
 *                       description: Potential revenue minus stock value.
 *                       example: "700000.00"
 *                     lowStockProducts:
 *                       type: integer
 *                       description: Number of products below or at minimum stock.
 *                       example: 12
 *                     outOfStockProducts:
 *                       type: integer
 *                       description: Number of products with zero or negative stock.
 *                       example: 5
 *                 products:
 *                   type: array
 *                   description: Active products ordered alphabetically.
 *                   items:
 *                     type: object
 *                     required:
 *                       - productId
 *                       - productName
 *                       - sku
 *                       - currentStock
 *                       - buyingPrice
 *                       - sellingPrice
 *                       - stockValue
 *                       - potentialRevenue
 *                       - potentialGrossProfit
 *                       - status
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
 *                       currentStock:
 *                         type: integer
 *                         example: 50
 *                       buyingPrice:
 *                         type: string
 *                         example: "1400.00"
 *                       sellingPrice:
 *                         type: string
 *                         example: "1600.00"
 *                       stockValue:
 *                         type: string
 *                         description: Current stock multiplied by buying price.
 *                         example: "70000.00"
 *                       potentialRevenue:
 *                         type: string
 *                         description: Current stock multiplied by selling price.
 *                         example: "80000.00"
 *                       potentialGrossProfit:
 *                         type: string
 *                         description: Potential revenue minus stock value.
 *                         example: "10000.00"
 *                       status:
 *                         type: string
 *                         enum:
 *                           - IN_STOCK
 *                           - LOW_STOCK
 *                           - OUT_OF_STOCK
 *                         example: IN_STOCK
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 *       500:
 *         description: Failed to generate stock report
 */
export {};
