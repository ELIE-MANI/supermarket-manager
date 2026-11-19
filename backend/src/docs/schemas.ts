
/**
 * @openapi
 * components:
 *   schemas:
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *
 *     LoginRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           description: User email address
 *           example: owner@example.test
 *         password:
 *           type: string
 *           format: password
 *
 *     ProductInput:
 *       type: object
 *       required:
 *         - name
 *         - sku
 *         - buyingPrice
 *         - sellingPrice
 *         - categoryId
 *       properties:
 *         name:
 *           type: string
 *           maxLength: 150
 *           example: Fanta 500ml
 *         sku:
 *           type: string
 *           maxLength: 50
 *           example: FANTA-500
 *         barcode:
 *           type: string
 *           nullable: true
 *           maxLength: 100
 *         buyingPrice:
 *           type: number
 *           minimum: 0
 *           maximum: 9999999999.99
 *           example: 1000
 *         sellingPrice:
 *           type: number
 *           minimum: 0
 *           maximum: 9999999999.99
 *           example: 1200
 *         minimumStock:
 *           type: integer
 *           minimum: 0
 *           default: 5
 *           example: 10
 *         categoryId:
 *           type: string
 *           format: uuid
 *           description: Category must belong to the active business
 *
 *     Product:
 *       allOf:
 *         - $ref: '#/components/schemas/ProductInput'
 *         - type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             businessId:
 *               type: string
 *               format: uuid
 *             isActive:
 *               type: boolean
 *             category:
 *               type: object
 *               description: Related category entity
 * 
    LoginResponse:
      type: object
      required:
        - accessToken
        - tokenType
        - expiresIn
        - user
        - businesses
      properties:
        accessToken:
          type: string
          description: JWT access token valid for 15 minutes
        tokenType:
          type: string
          enum: [Bearer]
        expiresIn:
          type: integer
          example: 900
        user:
          type: object
          properties:
            id:
              type: string
              format: uuid
            name:
              type: string
            email:
              type: string
              format: email
        businesses:
          type: array
          items:
            type: object
            properties:
              id:
                type: string
                format: uuid
              name:
                type: string
              role:
                type: string
                enum: [OWNER, MANAGER, CASHIER]

    SaleItemInput:
      type: object
      required:
        - productId
        - quantity
      properties:
        productId:
          type: string
          format: uuid
        quantity:
          type: integer
          minimum: 1
          example: 2
        unitPrice:
          type: number
          minimum: 0
          maximum: 9999999999.99
          description: Optional selling price override

    SaleInput:
      type: object
      required:
        - paymentMethod
        - items
      properties:
        paymentMethod:
          type: string
          enum: [CASH, MTN_MOMO, CREDIT]
        customerId:
          type: string
          format: uuid
          description: Required when paymentMethod is CREDIT
        items:
          type: array
          minItems: 1
          items:
            $ref: '#/components/schemas/SaleItemInput'
        notes:
          type: string
          nullable: true

    SaleProductSummary:
      type: object
      properties:
        id:
          type: string
          format: uuid
        name:
          type: string
        sku:
          type: string

    SaleDetailItem:
      type: object
      properties:
        id:
          type: string
          format: uuid
        product:
          $ref: '#/components/schemas/SaleProductSummary'
        quantity:
          type: integer
        unitCost:
          type: number
        unitPrice:
          type: number
        totalPrice:
          type: number
        totalCost:
          type: number
        grossProfit:
          type: number

    Sale:
      type: object
      description: Sale entity returned by the API
      properties:
        id:
          type: string
          format: uuid
        businessId:
          type: string
          format: uuid
        totalAmount:
          type: string
          description: Decimal amount represented as a string
        paymentMethod:
          type: string
          enum: [CASH, MTN_MOMO, CREDIT]
        notes:
          type: string
          nullable: true
        saleDate:
          type: string
          format: date-time

    SaleDetail:
      allOf:
        - $ref: '#/components/schemas/Sale'
        - type: object
          properties:
            totalAmount:
              type: number
            items:
              type: array
              items:
                $ref: '#/components/schemas/SaleDetailItem'
            totalCost:
              type: number
            grossProfit:
              type: number

 */
export {};
