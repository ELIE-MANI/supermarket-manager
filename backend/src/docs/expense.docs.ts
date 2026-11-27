
/**
 * @openapi
 * /api/expenses:
 *   get:
 *     tags: [Expenses]
 *     summary: Retrieve business expenses
 *     description: Returns expenses for the selected business, ordered by expense date descending. Only OWNER and MANAGER can access this endpoint.
 *     responses:
 *       200:
 *         description: Expenses retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     format: uuid
 *                   category:
 *                     type: string
 *                   amount:
 *                     type: string
 *                     example: "30000.00"
 *                   paymentMethod:
 *                     type: string
 *                     enum: [CASH, MTN_MOMO]
 *                   expenseDate:
 *                     type: string
 *                     format: date-time
 *                   notes:
 *                     type: string
 *                     nullable: true
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions or business access denied
 *       500:
 *         description: Failed to retrieve expenses
 *
 *   post:
 *     tags: [Expenses]
 *     summary: Create a business expense
 *     description: |
 *       Creates an expense for the selected business.
 *       Only OWNER and MANAGER can create expenses.
 *       Category must be nonempty and cannot exceed 100 characters.
 *       Amount must be positive and cannot exceed 9999999999.99.
 *       Amounts are rounded to two decimal places.
 *       If expenseDate is omitted, the current date and time are used.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [category, amount, paymentMethod]
 *             properties:
 *               category:
 *                 type: string
 *                 maxLength: 100
 *                 example: Transport
 *               amount:
 *                 oneOf:
 *                   - type: number
 *                   - type: string
 *                 example: 30000
 *               paymentMethod:
 *                 type: string
 *                 enum: [CASH, MTN_MOMO]
 *               expenseDate:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *                 example: Transporting goods from supplier
 *     responses:
 *       201:
 *         description: Expense created successfully
 *       400:
 *         description: Invalid expense input
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions or business access denied
 *       500:
 *         description: Failed to create expense
 */
export {};
