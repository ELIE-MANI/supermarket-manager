
/**
 * @openapi
 * components:
 *   schemas:
 *
 *     Category:
 *       type: object
 *       required:
 *         - id
 *         - businessId
 *         - name
 *         - createdAt
 *         - updatedAt
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         businessId:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           maxLength: 100
 *           example: Beverages
 *         description:
 *           type: string
 *           nullable: true
 *           example: Soft drinks, juice, and bottled water
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2026-11-27T09:30:00.000Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-11-27T09:30:00.000Z"

 *
 *     CreateCategoryRequest:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           description: Required nonempty category name.
 *           example: Beverages
 *         description:
 *           type: string
 *           nullable: true
 *           example: Soft drinks and bottled water
 *
 *     UpdateCategoryRequest:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           example: Food and Beverages
 *         description:
 *           type: string
 *           nullable: true
 *           description: |
 *             Optional. If omitted, the existing description
 *             is preserved. Empty or non-string values clear it.
 *           example: Food items and beverages
 *
 * /api/categories:
 *   get:
 *     tags: [Categories]
 *     summary: Retrieve business categories
 *     description: |
 *       Returns all categories belonging to the selected
 *       business, ordered alphabetically by name.
 *
 *       Requires authentication and business access.
 *     responses:
 *       200:
 *         description: Categories retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Category'
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 *       500:
 *         description: Failed to fetch categories
 *
 *   post:
 *     tags: [Categories]
 *     summary: Create a category
 *     description: |
 *       Creates a category for the selected business.
 *
 *       The category name is trimmed before saving.
 *       Duplicate names within the same business
 *       are not allowed.
 *
 *       Requires a management role.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCategoryRequest'
 *     responses:
 *       201:
 *         description: Category created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Category'
 *       400:
 *         description: Invalid or missing category name
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Category name is required
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions or business access denied
 *       409:
 *         description: Category name already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Category with this name already exists
 *       500:
 *         description: Failed to create category
 *
 * /api/categories/{id}:
 *   put:
 *     tags: [Categories]
 *     summary: Update a category
 *     description: |
 *       Updates a category belonging to the selected business.
 *
 *       A valid category UUID and nonempty name are required.
 *       Duplicate category names are not allowed.
 *
 *       If description is omitted, its existing value
 *       remains unchanged.
 *
 *       Requires a management role.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Category UUID.
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCategoryRequest'
 *     responses:
 *       200:
 *         description: Category updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Category'
 *       400:
 *         description: Invalid category UUID or category name
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             examples:
 *               invalidId:
 *                 value:
 *                   message: Valid category id is required
 *               invalidName:
 *                 value:
 *                   message: Category name is required
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions or business access denied
 *       404:
 *         description: Category not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Category not found
 *       409:
 *         description: Category name already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Category with this name already exists
 *       500:
 *         description: Failed to update category
 *
 *   delete:
 *     tags: [Categories]
 *     summary: Delete a category
 *     description: |
 *       Deletes a category belonging to the selected business.
 *
 *       A category cannot be deleted while products
 *       are assigned to it. Reassign those products
 *       before attempting deletion.
 *
 *       Requires a management role.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Category UUID.
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Category deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Category deleted successfully
 *       400:
 *         description: Invalid category UUID
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Valid category id is required
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions or business access denied
 *       404:
 *         description: Category not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Category not found
 *       409:
 *         description: Category has assigned products
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Cannot delete this category because products are assigned to it. Reassign those products first.
 *       500:
 *         description: Failed to delete category
 */
export {};
