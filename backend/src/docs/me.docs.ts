
/**
 * @openapi
 * /api/me:
 *   get:
 *     tags: [Authentication]
 *     summary: Verify the authenticated user
 *     description: |
 *       Confirms that the request has passed authentication
 *       and returns the authenticated user's identifier.
 *
 *       Requires authentication.
 *     responses:
 *       200:
 *         description: User authenticated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - message
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Authenticated successfully
 *                 userId:
 *                   type: string
 *                   format: uuid
 *                   description: Authenticated user's identifier.
 *       401:
 *         description: Authentication required or invalid credentials
 */
export {};
