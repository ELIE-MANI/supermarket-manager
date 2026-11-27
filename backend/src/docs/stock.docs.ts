
/**
 * @openapi
 * /api/stock:
 *   get:
 *     tags: [Stock]
 *     summary: Retrieve stock summary
 *     description: Returns stock for active products in the selected business. Available to OWNER, MANAGER, and CASHIER.
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [IN_STOCK, LOW_STOCK, OUT_OF_STOCK]
 *     responses:
 *       200:
 *         description: Stock summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   productId:
 *                     type: string
 *                     format: uuid
 *                   productName:
 *                     type: string
 *                   sku:
 *                     type: string
 *                   buyingPrice:
 *                     type: string
 *                   sellingPrice:
 *                     type: string
 *                   minimumStock:
 *                     type: integer
 *                   currentStock:
 *                     type: integer
 *                   stockValue:
 *                     type: string
 *                   status:
 *                     type: string
 *                     enum: [IN_STOCK, LOW_STOCK, OUT_OF_STOCK]
 *       400:
 *         description: Invalid stock status
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 *       500:
 *         description: Failed to retrieve stock
 *
 * /api/stock/adjustments:
 *   post:
 *     tags: [Stock]
 *     summary: Create stock adjustment
 *     description: Only OWNER and MANAGER can adjust stock. Outgoing adjustments cannot exceed available stock.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId, type, quantity]
 *             properties:
 *               productId:
 *                 type: string
 *                 format: uuid
 *               type:
 *                 type: string
 *                 enum: [ADJUSTMENT_IN, ADJUSTMENT_OUT]
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Stock adjustment created successfully
 *       400:
 *         description: Invalid adjustment or insufficient stock
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Product not found
 *       500:
 *         description: Failed to create stock adjustment
 *
 * /api/stock/{productId}/history:
 *   get:
 *     tags: [Stock]
 *     summary: Retrieve product stock history
 *     description: Returns stock movements for a product, newest first.
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Stock history retrieved successfully
 *       400:
 *         description: Invalid product UUID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 *       404:
 *         description: Product not found
 *       500:
 *         description: Failed to retrieve stock history
 */
export {};
