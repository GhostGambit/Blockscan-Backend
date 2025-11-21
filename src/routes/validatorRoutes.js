// src/routes/validatorRoutes.js
const express = require("express");

const {
  getValidatorDetails,
  getValidatorBlocks,
} = require("../controllers/validatorController");

const router = express.Router();

router.get("/:id", getValidatorDetails);
router.get("/:id/blocks", getValidatorBlocks);

module.exports = router;
