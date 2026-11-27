
/**
 * @openapi
 * /api/purchases:
 *   get:
 *     tags: [Purchases]
 *     summary: List purchases
 *     description: Returns purchases for the selected business, newest first. OWNER and MANAGER only.
 *     responses:
 *       200:
 *         description: Purchases retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Purchase'
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       500:
 *         description: Failed to retrieve purchases
 *
 *   post:
 *     tags: [Purchases]
 *     summary: Create purchase
 *     description: |
 *       Creates a purchase for the selected business.
 *
 *       OWNER and MANAGER only.
 *
 *       Business rules:
 *       - At least one purchase item is required.
 *       - Each product must belong to the selected business.
 *       - Quantity must be a positive whole number.
 *       - Unit cost must be non-negative.
 *       - Purchase increases stock.
 *       - The latest purchase cost updates the product buying price.
 *       - Purchase and stock movements are saved in one transaction.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PurchaseInput'
 *     responses:
 *       201:
 *         description: Purchase created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Purchase created successfully
 *                 purchase:
 *                   $ref: '#/components/schemas/Purchase'
 *       400:
 *         description: Invalid purchase data
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Product not found
 *       500:
 *         description: Failed to create purchase
 *
 * /api/purchases/{id}:
 *   get:
 *     tags: [Purchases]
 *     summary: Get purchase details
 *     description: Returns a purchase and its associated items. OWNER and MANAGER only.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Purchase details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PurchaseDetail'
 *       400:
 *         description: Invalid purchase UUID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Purchase not found
 *       500:
 *         description: Failed to retrieve purchase
 */
export {};
