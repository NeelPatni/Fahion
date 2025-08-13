// import express from "express";
// import cors from "cors";
// import Razorpay from "razorpay";

// const app = express();
// app.use(cors());
// app.use(express.json());


// // Razorpay instance
// const razorpay = new Razorpay({
  
//     key_id: "rzp_test_eZnASik5uDk8Up", 
//     key_secret: "Vy0IdRKm6u3fvKw9exUq74Yl" 
// });

// // Create order route
// app.post("/create-order", async (req, res) => {
//     const { amount } = req.body;

//     // --- Added Debugging Logs ---
//     console.log(`Received request to create order. Amount: ${amount}`);

//     // Basic validation for amount
//     if (!amount || isNaN(amount) || amount <= 0) {
//         console.error("Invalid amount received:", amount);
//         return res.status(400).send("Bad Request: Amount is missing or invalid.");
//     }

//     try {
//         const orderOptions = {
//             amount: Math.round(amount * 100), // Convert rupees to paise and round to nearest integer
//             currency: "INR",
//             receipt: `receipt_order_${Date.now()}`, // Unique receipt ID
//             payment_capture: 1 // Auto capture payment after successful authorization
//         };

//         console.log("Attempting to create Razorpay order with options:", orderOptions);

//         const order = await razorpay.orders.create(orderOptions);
//         console.log("Razorpay order created successfully:", order);
//         res.json(order);

//     } catch (error) {
//         // --- Enhanced Error Logging ---
//         console.error("Error creating Razorpay order:");
//         if (error.error && error.error.description) {
//             console.error("Razorpay API Error Description:", error.error.description);
//         }
//         console.error("Full Error Object:", error); // Log the full error object for detailed debugging

//         // Send a more informative error message to the client
//         res.status(500).json({
//             message: "Failed to create Razorpay order.",
//             razorpayError: error.error ? error.error.description : "Unknown Razorpay error"
//         });
//     }
// });

// const PORT = process.env.PORT || 5000; // Use environment variable or default to 5000
// app.listen(PORT, () => {
//     console.log(`Server running on http://localhost:${PORT}`);
// });

import express from "express";
import cors from "cors";
import Razorpay from "razorpay";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
app.use(cors());
app.use(express.json());

// Deployment path setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_eZnASik5uDk8Up",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "Vy0IdRKm6u3fvKw9exUq74Yl",
});

// Create order route
app.post("/create-order", async (req, res) => {
  const { amount } = req.body;
  if (!amount || isNaN(amount) || amount <= 0) {
    return res.status(400).send("Bad Request: Amount is missing or invalid.");
  }
  try {
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `receipt_order_${Date.now()}`,
      payment_capture: 1,
    });
    res.json(order);
  } catch (error) {
    res.status(500).json({
      message: "Failed to create Razorpay order.",
      razorpayError: error.error?.description || "Unknown Razorpay error",
    });
  }
});

// Frontend and Backend Connection //

const fashionPath = path.join(__dirname, "../fashion");
console.log("Serving static from:", fashionPath); // debug

app.use(express.static(fashionPath));

app.get("*", (req, res) => {
  res.sendFile(path.resolve(fashionPath, "index.html"));
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
