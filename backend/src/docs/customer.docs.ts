
/**
 * @openapi
 * /api/customers:
 *   get:
 *     tags: [Customers]
 *     summary: List active customers
 *     description: Returns active customers belonging to the selected business, ordered by name.
 *     responses:
 *       200:
 *         description: Customers retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 customers:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Customer'
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 *       500:
 *         description: Failed to fetch customers
 *
 *   post:
 *     tags: [Customers]
 *     summary: Create customer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CustomerInput'
 *     responses:
 *       201:
 *         description: Customer created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 customer:
 *                   $ref: '#/components/schemas/Customer'
 *       400:
 *         description: Invalid customer data
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 *       500:
 *         description: Failed to create customer
 *
 * /api/customers/payments:
 *   post:
 *     tags: [Customers]
 *     summary: Record customer payment
 *     description: |
 *       Records a payment against a customer's outstanding credit balance.
 *
 *       Rules:
 *       - Customer must belong to the selected business and be active.
 *       - Payment must be at least 0.01 RWF.
 *       - Payment cannot exceed the outstanding balance.
 *       - Customer row is locked during payment processing.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CustomerPaymentInput'
 *     responses:
 *       201:
 *         description: Payment recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 payment:
 *                   $ref: '#/components/schemas/CustomerPayment'
 *       400:
 *         description: Invalid payment or amount exceeds outstanding debt
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Business access denied
 *       404:
 *         description: Customer not found or inactive
 *       500:
 *         description: Failed to record customer payment
 *
 * /api/customers/{id}:
 *   get:
 *     tags: [Customers]
 *     summary: Get customer by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Customer retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 customer:
 *                   $ref: '#/components/schemas/Customer'
 *       400:
 *         description: Invalid customer UUID
 *       404:
 *         description: Customer not found
 *
 * /api/customers/{id}/balance:
 *   get:
 *     tags: [Customers]
 *     summary: Get customer outstanding balance
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Customer balance retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CustomerBalance'
 *       400:
 *         description: Invalid customer UUID
 *       404:
 *         description: Customer not found or inactive
 *
 * /api/customers/{id}/payments:
 *   get:
 *     tags: [Customers]
 *     summary: Get customer payment history
 *     description: Returns payments ordered by payment date, newest first.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Payment history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 payments:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CustomerPayment'
 *       400:
 *         description: Invalid customer UUID
 *       404:
 *         description: Customer not found or inactive
 */
export {};
