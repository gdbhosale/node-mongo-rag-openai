const OpenAI = require("openai");
require("dotenv").config();
const express = require("express");
const connectDB = require("./config/database");
const { getCustomerData, customerDataToContext } = require("./helpers/customer");

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initiate OpenAI
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Routes
app.get("/chat", async (req, res) => {
  const customerId = req.query.id;
  const question = req.query.q;
  console.log("/chat -", customerId, '-', question);
  const customerData = await getCustomerData(customerId);

  const customerContext = customerDataToContext(customerData);

  console.log("customerData", customerData);
  console.log("customerContext", customerContext);

  const chat = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [
      { role: "system", content: "Only answer from the context. Never modify orders." },
      { role: "user", content: `Context:\n${customerContext}\n\nQuestion: ${question}` }
    ]
  });

  res.json({ answer: chat.choices[0].message.content });
});

// Health check route
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
