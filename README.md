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