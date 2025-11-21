// src/controllers/walletController.js
const { pool } = require("../config/connectDB");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/wallets/:address
const getWalletDetails = asyncHandler(async (req, res) => {
  const { address } = req.params;

  const query = `
    SELECT 
      w.wallet_id,
      w.address,
      u.username,
      COALESCE(SUM(th.amount), 0) AS total_token_balance,
      (
        SELECT COUNT(*) 
        FROM transactions t
        WHERE t.from_wallet_id = w.wallet_id 
           OR t.to_wallet_id = w.wallet_id
      ) AS total_transactions,
      w.created_at
    FROM wallets w
    LEFT JOIN users u ON w.user_id = u.user_id
    LEFT JOIN token_holdings th ON th.wallet_id = w.wallet_id
    WHERE w.address = $1
    GROUP BY w.wallet_id, w.address, u.username, w.created_at;
  `;

  const result = await pool.query(query, [address]);

  if (!result.rows.length) {
    return res.status(404).json({ message: "Wallet not found" });
  }

  res.status(200).json({
    message: "Wallet details retrieved",
    wallet: result.rows[0],
  });
});

// GET /api/wallets/:address/holdings
const getWalletHoldings = asyncHandler(async (req, res) => {
  const { address } = req.params;

  const query = `
    SELECT 
      w.address,
      t.token_symbol,
      t.token_name,
      t.decimals,
      th.amount
    FROM token_holdings th
    JOIN wallets w ON th.wallet_id = w.wallet_id
    JOIN tokens t ON th.token_id = t.token_id
    WHERE w.address = $1
    ORDER BY t.token_symbol;
  `;

  const result = await pool.query(query, [address]);

  res.status(200).json({
    message: "Wallet holdings retrieved",
    holdings: result.rows,
  });
});

// GET /api/wallets/:address/transactions
const getWalletTransactions = asyncHandler(async (req, res) => {
  const { address } = req.params;
  const limit = Number(req.query.limit) || 20;
  const offset = Number(req.query.offset) || 0;

  const query = `
    SELECT
      t.transaction_id,
      t.tx_hash,
      fw.address AS from_address,
      tw.address AS to_address,
      b.block_hash,
      tok.token_symbol,
      tok.token_name,
      t.amount,
      t.fee,
      t.timestamp
    FROM transactions t
    LEFT JOIN wallets fw ON t.from_wallet_id = fw.wallet_id
    LEFT JOIN wallets tw ON t.to_wallet_id = tw.wallet_id
    LEFT JOIN blocks b ON t.block_id = b.block_id
    LEFT JOIN tokens tok ON t.token_id = tok.token_id
    WHERE (fw.address = $1 OR tw.address = $1)
    ORDER BY t.timestamp DESC
    LIMIT $2 OFFSET $3;
  `;

  const result = await pool.query(query, [address, limit, offset]);

  res.status(200).json({
    message: "Wallet transactions retrieved",
    transactions: result.rows,
  });
});

module.exports = {
  getWalletDetails,
  getWalletHoldings,
  getWalletTransactions,
};
