
/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Log in
 *     description: Authenticate with email and password.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Authentication successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       400:
 *         description: Missing or invalid email/password
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Invalid credentials
 *       500:
 *         description: Login failed
 *
 * /api/me:
 *   get:
 *     tags:
 *       - Authentication
 *     summary: Get authenticated user ID
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Authenticated user information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 userId:
 *                   type: string
 *                   format: uuid
 *       401:
 *         description: Authentication required
 *
 * /api/business-context:
 *   get:
 *     tags:
 *       - Business Context
 *     summary: Verify business membership
 *     description: Checks whether the user has active access to the selected business.
 *     responses:
 *       200:
 *         description: Business access granted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 businessId:
 *                   type: string
 *                   format: uuid
 *                 role:
 *                   type: string
 *                   enum: [OWNER, MANAGER, CASHIER]
 *       400:
 *         description: Invalid X-Business-Id
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 */
export {};
