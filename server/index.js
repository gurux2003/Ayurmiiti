import express from "express";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 8787;

// ✅ Root route (important for Railway health)
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

// ✅ Health check
app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "mail-server" });
});

// ✅ CORS
const corsOrigin = process.env.CORS_ORIGIN || "*";

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", corsOrigin);
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(express.json());

// ✅ Safe transporter (no crash)
const createTransporter = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } =
    process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn("⚠️ SMTP not configured");
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: SMTP_SECURE === "true",
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
};

// ✅ Order email template
const renderOrderEmailHtml = (order = {}, storeName = "Ayurmitti") => {
  return `
    <h2>Thank you for your order!</h2>
    <p>Hello ${order.customer || "Customer"}, your order has been received.</p>
    <p><strong>Order ID:</strong> ${order.id || "-"}</p>
    <p><strong>Total:</strong> ₹${order.amount || 0}</p>
  `;
};

// ✅ Send order email
app.post("/api/send-order-confirmation", async (req, res) => {
  try {
    const { order, storeName } = req.body;

    if (!order || !order.email) {
      return res.status(400).json({ error: "Missing order email" });
    }

    const transporter = createTransporter();

    if (!transporter) {
      return res.status(500).json({
        error: "Email service not configured",
      });
    }

    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: order.email,
      subject: `${storeName || "Ayurmitti"} Order Confirmation`,
      html: renderOrderEmailHtml(order, storeName),
    });

    res.json({ success: true, messageId: info.messageId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ Start server
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
