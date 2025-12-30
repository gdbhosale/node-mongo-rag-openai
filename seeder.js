require("dotenv").config();
const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");

const connectDB = require("./config/database");
const Category = require("./models/Category");
const Product = require("./models/Product");
const Customer = require("./models/Customer");
const Address = require("./models/Address");
const Order = require("./models/Order");

// Connect to database
connectDB();

const seedDatabase = async () => {
  try {
    // Clear existing data
    console.log("Clearing existing data...");
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Customer.deleteMany({});
    await Address.deleteMany({});
    await Order.deleteMany({});

    // Seed Categories (5)
    console.log("Seeding categories...");
    const categories = [];
    const categoryNames = [
      "Electronics",
      "Clothing",
      "Home & Garden",
      "Books",
      "Sports & Outdoors",
    ];

    for (let i = 0; i < 5; i++) {
      const category = await Category.create({
        name: categoryNames[i],
        description: faker.commerce.productDescription(),
        slug: categoryNames[i].toLowerCase().replace(/\s+/g, "-"),
      });
      categories.push(category);
    }
    console.log(`Created ${categories.length} categories`);

    // Seed Products (30)
    console.log("Seeding products...");
    const products = [];
    for (let i = 0; i < 30; i++) {
      const category = faker.helpers.arrayElement(categories);
      const product = await Product.create({
        name: faker.commerce.productName(),
        description: faker.commerce.productDescription(),
        price: parseFloat(faker.commerce.price({ min: 10, max: 1000 })),
        stock: faker.number.int({ min: 0, max: 1000 }),
        category: category._id,
        sku: `SKU-${faker.string.alphanumeric(8).toUpperCase()}`,
        image: faker.image.url(),
      });
      products.push(product);
    }
    console.log(`Created ${products.length} products`);

    // Seed Customers (50)
    console.log("Seeding customers...");
    const customers = [];
    for (let i = 0; i < 50; i++) {
      const customer = await Customer.create({
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        email: faker.internet.email().toLowerCase(),
        phone: faker.phone.number(),
        dateOfBirth: faker.date.birthdate({ min: 18, max: 80, mode: "age" }),
      });
      customers.push(customer);
    }
    console.log(`Created ${customers.length} customers`);

    // Seed Addresses (80)
    console.log("Seeding addresses...");
    const addresses = [];
    for (let i = 0; i < 80; i++) {
      const customer = faker.helpers.arrayElement(customers);
      const address = await Address.create({
        customer: customer._id,
        type: faker.helpers.arrayElement(["billing", "shipping", "both"]),
        street: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state({ abbreviated: true }),
        zipCode: faker.location.zipCode(),
        country: "USA",
        isDefault: faker.datatype.boolean(),
      });
      addresses.push(address);
    }
    console.log(`Created ${addresses.length} addresses`);

    // Seed Orders (100) - distributed over last 1 year
    console.log("Seeding orders...");
    const orders = [];
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    for (let i = 0; i < 100; i++) {
      const customer = faker.helpers.arrayElement(customers);

      // Get customer's addresses
      const customerAddresses = addresses.filter(
        (addr) => addr.customer.toString() === customer._id.toString()
      );

      // If no addresses, create one on the fly
      let shippingAddress, billingAddress;
      if (customerAddresses.length > 0) {
        shippingAddress = faker.helpers.arrayElement(customerAddresses);
        billingAddress = faker.helpers.arrayElement(customerAddresses);
      } else {
        // Create addresses for this customer
        const newShipping = await Address.create({
          customer: customer._id,
          type: "shipping",
          street: faker.location.streetAddress(),
          city: faker.location.city(),
          state: faker.location.state({ abbreviated: true }),
          zipCode: faker.location.zipCode(),
          country: "USA",
          isDefault: true,
        });
        const newBilling = await Address.create({
          customer: customer._id,
          type: "billing",
          street: faker.location.streetAddress(),
          city: faker.location.city(),
          state: faker.location.state({ abbreviated: true }),
          zipCode: faker.location.zipCode(),
          country: "USA",
          isDefault: false,
        });
        shippingAddress = newShipping;
        billingAddress = newBilling;
        addresses.push(newShipping, newBilling);
      }

      // Create order items (1-5 items per order)
      const itemCount = faker.number.int({ min: 1, max: 5 });
      const orderItems = [];
      let subtotal = 0;

      for (let j = 0; j < itemCount; j++) {
        const product = faker.helpers.arrayElement(products);
        const quantity = faker.number.int({ min: 1, max: 5 });
        const price = product.price;
        const itemTotal = price * quantity;
        subtotal += itemTotal;

        orderItems.push({
          product: product._id,
          quantity,
          price,
        });
      }

      const tax = subtotal * 0.1; // 10% tax
      const shipping = faker.number.float({
        min: 5,
        max: 25,
        fractionDigits: 2,
      });
      const total = subtotal + tax + shipping;

      // Random date within last year
      const randomDate = faker.date.between({
        from: oneYearAgo,
        to: new Date(),
      });

      const order = await Order.create({
        orderNumber: `ORD-${faker.string.alphanumeric(10).toUpperCase()}`,
        customer: customer._id,
        shippingAddress: shippingAddress._id,
        billingAddress: billingAddress._id,
        items: orderItems,
        subtotal: parseFloat(subtotal.toFixed(2)),
        tax: parseFloat(tax.toFixed(2)),
        shipping: parseFloat(shipping.toFixed(2)),
        total: parseFloat(total.toFixed(2)),
        status: faker.helpers.arrayElement([
          "pending",
          "processing",
          "shipped",
          "delivered",
          "cancelled",
        ]),
        orderDate: randomDate,
      });
      orders.push(order);
    }
    console.log(`Created ${orders.length} orders`);

    console.log("\n✅ Database seeding completed successfully!");
    console.log(`📊 Summary:`);
    console.log(`   - Categories: ${categories.length}`);
    console.log(`   - Products: ${products.length}`);
    console.log(`   - Customers: ${customers.length}`);
    console.log(`   - Addresses: ${addresses.length}`);
    console.log(`   - Orders: ${orders.length}`);

    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();
