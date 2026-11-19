
/**
 * @openapi
 * /api/products:
 *   get:
 *     tags: [Products]
 *     summary: List products
 *     description: Returns products belonging to the selected business, ordered by name.
 *     responses:
 *       200:
 *         description: Product list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Product'
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 *
 *   post:
 *     tags: [Products]
 *     summary: Create a product
 *     description: "Allowed roles: OWNER, MANAGER. SKU and barcode must be unique within the business."
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductInput'
 *     responses:
 *       201:
 *         description: Product created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       400:
 *         description: Invalid product input
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Category not found in this business
 *       409:
 *         description: Duplicate SKU or barcode
 *
 * /api/products/{id}:
 *   parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       schema:
 *         type: string
 *         format: uuid
 *       description: Product UUID
 *
 *   get:
 *     tags: [Products]
 *     summary: Get product by ID
 *     responses:
 *       200:
 *         description: Product found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Product not found
 *
 *   put:
 *     tags: [Products]
 *     summary: Update a product
 *     description: "Allowed roles: OWNER, MANAGER. Requires the complete product input, not a partial update."
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductInput'
 *     responses:
 *       200:
 *         description: Product updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       400:
 *         description: Invalid input or UUID
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Product or category not found
 *       409:
 *         description: Duplicate SKU or barcode
 */
export {};
