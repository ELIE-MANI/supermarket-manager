
/**
 * @openapi
 * /api/business-context:
 *   get:
 *     tags: [Business Context]
 *     summary: Verify access to the selected business
 *     description: |
 *       Confirms that the authenticated user has access
 *       to the selected business.
 *
 *       Returns the business identifier and the user's
 *       role within that business.
 *
 *       Requires authentication and business access.
 *     responses:
 *       200:
 *         description: Business access granted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - message
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Business access granted
 *                 businessId:
 *                   type: string
 *                   format: uuid
 *                   description: Identifier of the selected business.
 *                 role:
 *                   type: string
 *                   description: Authenticated user's role in the business.
 *                   example: OWNER
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 */
export {};
