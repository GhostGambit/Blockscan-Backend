// src/app.js
const express = require("express");
const cors = require("cors");

const walletRoutes = require("./routes/walletRoutes.js");
const blockRoutes = require("./routes/blockRoutes.js");
const tokenRoutes = require("./routes/tokenRoutes.js");
const validatorRoutes = require("./routes/validatorRoutes.js");
const searchRoutes = require("./routes/searchRoutes.js");

const app = express();


// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/wallets", walletRoutes);
app.use("/api/blocks", blockRoutes);
app.use("/api/tokens", tokenRoutes);
app.use("/api/validators", validatorRoutes);
app.use("/api/search", searchRoutes);

// Default route
app.get("/", (req, res) => {
  res.send("SolScan Backend Running...");
});

module.exports = app;
