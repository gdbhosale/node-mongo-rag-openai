# Node Mongo RAG OpenAI

Example eCommerce ChatBot in Node+Mongo with OpenAI RAG

## Project Structure

This project includes a complete eCommerce structure with MongoDB and Mongoose:

### Mongoose Models

- **Category** - Product categories
- **Product** - Products linked to categories
- **Customer** - Customer information
- **Address** - Customer addresses (billing/shipping)
- **Order** - Orders with items, linked to customers and addresses

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the root directory:

```
MONGODB_URI=mongodb://localhost:27017/ecommerce
PORT=3000
```

3. Make sure MongoDB is running on your system

4. Seed the database with dummy data:

```bash
npm run seed
```

This will create:

- 5 categories
- 30 products
- 50 customers
- 80 addresses
- 100 orders (distributed over the last 1 year)

## Running the Server

Start the Express server:

```bash
npm start
```

The server will run on `http://localhost:3000` (or the PORT specified in `.env`)

## API Endpoints

- `GET /chat` - Returns empty JSON response `{}`
- `GET /health` - Health check endpoint

## Project Structure

```
├── config/
│   └── database.js       # MongoDB connection
├── models/
│   ├── Category.js       # Category model
│   ├── Product.js        # Product model
│   ├── Customer.js       # Customer model
│   ├── Address.js        # Address model
│   └── Order.js          # Order model
├── seeder.js             # Data seeder script
├── server.js              # Express server
└── package.json
```

## Complete Customer Object for Context

```
{
  _id: new ObjectId('695360ad722f94c3411bbae0'),
  addresses: {
    '695360ad722f94c3411bbb40': {
      _id: new ObjectId('695360ad722f94c3411bbb40'),
      customer: new ObjectId('695360ad722f94c3411bbae0'),
      type: 'both',
      street: '4412 Muller Trace',
      city: 'Allen',
      state: 'DE',
      zipCode: '52325',
      country: 'USA',
      isDefault: false,
      createdAt: 2025-12-30T05:18:37.684Z,
      updatedAt: 2025-12-30T05:18:37.684Z,
      __v: 0
    }
    '695360ad722f94c3411bbb6e': {
      _id: new ObjectId('695360ad722f94c3411bbb6e'),
      customer: new ObjectId('695360ad722f94c3411bbae0'),
      type: 'billing',
      street: '740 Wanda Manors',
      city: 'Kshlerinville',
      state: 'OH',
      zipCode: '94201',
      country: 'USA',
      isDefault: true,
      createdAt: 2025-12-30T05:18:37.700Z,
      updatedAt: 2025-12-30T05:18:37.700Z,
      __v: 0
    }
  },
  orders: [
    {
      _id: new ObjectId('695360ad722f94c3411bbc00'),
      orderNumber: 'ORD-47YGMV975Y',
      customer: new ObjectId('695360ad722f94c3411bbae0'),
      shippingAddress: new ObjectId('695360ad722f94c3411bbb40'),
      billingAddress: new ObjectId('695360ad722f94c3411bbb40'),
      items: [Array],
      subtotal: 3592,
      tax: 359.2,
      shipping: 6.2,
      total: 3957.4,
      status: 'shipped',
      orderDate: 2025-09-20T19:47:06.547Z,
      createdAt: 2025-09-20T19:47:06.547Z
    },
    {
      _id: new ObjectId('695360ad722f94c3411bbc30'),
      orderNumber: 'ORD-BLKD3X3542',
      customer: new ObjectId('695360ad722f94c3411bbae0'),
      shippingAddress: new ObjectId('695360ad722f94c3411bbb6e'),
      billingAddress: new ObjectId('695360ad722f94c3411bbb6e'),
      items: [Array],
      subtotal: 3869,
      tax: 386.9,
      shipping: 6.16,
      total: 4262.06,
      status: 'cancelled',
      orderDate: 2025-07-16T20:59:15.572Z,
      createdAt: 2025-07-16T20:59:15.572Z
    }
  ]
}
```

## Customer Context in Natural Language

```
Customer:  ()
Orders:
  - Order ID: 695360ad722f94c3411bbc00, Date: Sun Sep 21 2025 01:17:06 GMT+0530 (India Standard Time), Status: shipped, Total: $3957.4
    Items:
      • Elegant Plastic Bike x5 ($269)
  - Order ID: 695360ad722f94c3411bbc30, Date: Thu Jul 17 2025 02:29:15 GMT+0530 (India Standard Time), Status: cancelled, Total: $4262.06
    Items:
      • Licensed Soft Hat x3 ($933)
  - Order ID: 695360ad722f94c3411bbca0, Date: Fri Jan 24 2025 12:48:30 GMT+0530 (India Standard Time), Status: shipped, Total: $7422.98
    Items:
      • Unbranded Fresh Hat x2 ($520)
  - Order ID: 695360ad722f94c3411bbd0a, Date: Sun Jan 05 2025 13:27:47 GMT+0530 (India Standard Time), Status: processing, Total: $13299.65
    Items:
      • Fantastic Wooden Chips x5 ($814)
  - Order ID: 695360ad722f94c3411bbd5f, Date: Tue Jan 14 2025 01:46:04 GMT+0530 (India Standard Time), Status: pending, Total: $6687.78
    Items:
      • Licensed Fresh Shirt x1 ($527)
  - Order ID: 695360ad722f94c3411bbdb4, Date: Mon Feb 10 2025 17:34:19 GMT+0530 (India Standard Time), Status: shipped, Total: $4688.87
    Items:
      • Ergonomic Steel Pizza x4 ($535)
```

TODO: Further enhancement needed in Context for better results.

## Output

Query:

```
http://localhost:3000/chat
  ?id=695360ad722f94c3411bbae0
  &q=How much did I spent in last 8 months ?
```

Response:

```
{
  "answer": "To calculate how much you spent in the last 8 months from the latest order date (Sun Sep 21 2025), we consider orders from around late January 2025 onwards.\n\nOrders in the last 8 months with status \"shipped\" or \"processing\" or \"pending\":\n- Sun Sep 21 2025: $3957.4 (shipped)\n- Sun Jan 05 2025: $13299.65 (processing)\n- Tue Jan 14 2025: $6687.78 (pending)\n- Mon Feb 10 2025: $4688.87 (shipped)\n\nTotal spent = $3957.4 + $13299.65 + $6687.78 + $4688.87 = $28533.7\n\nYou spent $28,533.7 in the last 8 months."
}
```

Query:

```
http://localhost:3000/chat
  ?id=695360ad722f94c3411bbae0
  &q=Whats the status of my last order ?
```

Response:

```
{
  "answer": "The status of your last order (Order ID: 695360ad722f94c3411bbc00, Date: Sun Sep 21 2025) is \"shipped.\""
}
```
