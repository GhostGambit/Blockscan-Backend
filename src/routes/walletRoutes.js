// src/routes/walletRoutes.js
const express = require("express");

const {
  getWalletDetails,
  getWalletHoldings,
  getWalletTransactions,
} = require("../controllers/walletController");

const router = express.Router();

router.get("/:address", getWalletDetails);
router.get("/:address/holdings", getWalletHoldings);
router.get("/:address/transactions", getWalletTransactions);

module.exports = router;