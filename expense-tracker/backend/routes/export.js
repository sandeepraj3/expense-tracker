// backend/routes/export.js
const express = require("express");
const { exportCSV } = require("../controllers/exportController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Custom middleware that checks both header and query param
const protectWithQueryToken = async (req, res, next) => {
  let token;

  // Check for token in headers first
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }
  // If not in headers, check query params
  else if (req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized to access this route",
    });
  }

  try {
    const jwt = require("jsonwebtoken");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Not authorized to access this route",
    });
  }
};

// Use custom middleware for export
router.use(protectWithQueryToken);

router.get("/csv", exportCSV);

module.exports = router;
