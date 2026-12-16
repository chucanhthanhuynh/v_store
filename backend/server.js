const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const categoryRoutes = require("./routes/categories");

const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);

app.get("/", (_req, res) => {
  res.json({
    message: "Backend V-Store đang chạy.",
    endpoints: {
      health: "/api/health",
      products: "/api/products",
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
    },
  });
});

app.get("/api/health", (req, res) => {
  res.json({ message: "Backend V-Store đang chạy" });
});

app.listen(5000, () => {
  console.log("Backend chạy tại http://localhost:5000");
});
