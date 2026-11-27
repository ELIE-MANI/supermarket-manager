
/**
 * @openapi
 * /api/reports/debt:
 *   get:
 *     tags: [Reports]
 *     summary: Retrieve customer and loan debt report
 *     description: |
 *       Generates a debt report for the selected business.
 *
 *       Includes customer credit sales, customer payments,
 *       outstanding customer balances, business loans,
 *       loan repayments, and remaining loan balances.
 *
 *       Customer results include active customers only
 *       and are ordered alphabetically by name.
 *
 *       Loan results include all business loans and
 *       are ordered by loan date, newest first.
 *
 *       No date parameters are required.
 *       Only OWNER and MANAGER can access this report.
 *     responses:
 *       200:
 *         description: Debt report generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [summary, customers, loans]
 *               properties:
 *                 summary:
 *                   type: object
 *                   required:
 *                     - totalCustomerCredit
 *                     - totalCustomerPayments
 *                     - totalCustomerOutstanding
 *                     - totalLoans
 *                     - totalBorrowed
 *                     - totalLoanPayments
 *                     - totalLoanOutstanding
 *                   properties:
 *                     totalCustomerCredit:
 *                       type: string
 *                       description: Total credit sales for active customers.
 *                       example: "500000.00"
 *                     totalCustomerPayments:
 *                       type: string
 *                       description: Total payments received from active customers.
 *                       example: "200000.00"
 *                     totalCustomerOutstanding:
 *                       type: string
 *                       description: Total remaining customer credit balance.
 *                       example: "300000.00"
 *                     totalLoans:
 *                       type: integer
 *                       description: Number of business loans.
 *                       example: 3
 *                     totalBorrowed:
 *                       type: string
 *                       description: Total original amount borrowed.
 *                       example: "1500000.00"
 *                     totalLoanPayments:
 *                       type: string
 *                       description: Total amount repaid on business loans.
 *                       example: "600000.00"
 *                     totalLoanOutstanding:
 *                       type: string
 *                       description: Total remaining business loan balance.
 *                       example: "900000.00"
 *                 customers:
 *                   type: array
 *                   description: Debt balances for active customers.
 *                   items:
 *                     type: object
 *                     required:
 *                       - customerId
 *                       - customerName
 *                       - phone
 *                       - totalCreditSales
 *                       - totalPayments
 *                       - outstandingBalance
 *                     properties:
 *                       customerId:
 *                         type: string
 *                         format: uuid
 *                       customerName:
 *                         type: string
 *                         example: Jean Claude
 *                       phone:
 *                         type: string
 *                         nullable: true
 *                         example: "0788123456"
 *                       totalCreditSales:
 *                         type: string
 *                         example: "150000.00"
 *                       totalPayments:
 *                         type: string
 *                         example: "50000.00"
 *                       outstandingBalance:
 *                         type: string
 *                         description: Credit sales minus customer payments.
 *                         example: "100000.00"
 *                 loans:
 *                   type: array
 *                   description: Business loans ordered newest first.
 *                   items:
 *                     type: object
 *                     required:
 *                       - loanId
 *                       - lender
 *                       - originalAmount
 *                       - totalPaid
 *                       - remainingBalance
 *                       - dueDate
 *                       - status
 *                     properties:
 *                       loanId:
 *                         type: string
 *                         format: uuid
 *                       lender:
 *                         type: string
 *                         example: Bank of Kigali
 *                       originalAmount:
 *                         type: string
 *                         example: "1000000.00"
 *                       totalPaid:
 *                         type: string
 *                         example: "400000.00"
 *                       remainingBalance:
 *                         type: string
 *                         description: Original amount minus total paid.
 *                         example: "600000.00"
 *                       dueDate:
 *                         type: string
 *                         format: date
 *                         nullable: true
 *                         example: "2027-06-30"
 *                       status:
 *                         type: string
 *                         description: Current loan status from the LoanStatus enum.
 *                         example: ACTIVE
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions or business access denied
 *       500:
 *         description: Failed to generate debt report
 */
export {};
