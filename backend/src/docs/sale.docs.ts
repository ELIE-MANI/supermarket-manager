
/**
 * @openapi
 * /api/sales:
 *   get:
 *     tags: [Sales]
 *     summary: Retrieve sales
 *     description: Returns sales belonging to the selected business, newest first. Allowed roles are OWNER, MANAGER, and CASHIER.
 *     responses:
 *       200:
 *         description: Sales retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Sale'
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 *       500:
 *         description: Failed to retrieve sales
 *
 *   post:
 *     tags: [Sales]
 *     summary: Create a sale
 *     description: |
 *       Creates a sale for the selected business.
 *
 *       Allowed roles: OWNER, MANAGER, CASHIER.
 *
 *       Business rules:
 *       - At least one item is required.
 *       - Each product must belong to the selected business.
 *       - Quantity must be a positive whole number.
 *       - Sufficient stock must be available.
 *       - CREDIT sales require an active customer.
 *       - When unitPrice is omitted, the product selling price is used.
 *       - Only OWNER and MANAGER may override unitPrice.
 *       - CASHIER must use the product's configured selling price.
 *       - Duplicate product lines are combined if their unit prices match.
 *       - Stock is reduced through stock movements.
 *       - Sale creation and stock movements occur in one database transaction.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SaleInput'
 *     responses:
 *       201:
 *         description: Sale created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Sale created successfully
 *                 sale:
 *                   $ref: '#/components/schemas/Sale'
 *       400:
 *         description: Invalid sale input, insufficient stock, or invalid customer
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 *       500:
 *         description: Failed to create sale
 *
 * /api/sales/{id}:
 *   get:
 *     tags: [Sales]
 *     summary: Retrieve sale details
 *     description: |
 *       Returns sale details for the selected business.
 *       OWNER and MANAGER receive cost and profit information.
 *       CASHIER receives sale details without cost and profit fields.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Sale details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SaleDetail'
 *       400:
 *         description: Invalid sale UUID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 *       404:
 *         description: Sale not found
 *       500:
 *         description: Failed to retrieve sale
 */
export {};
