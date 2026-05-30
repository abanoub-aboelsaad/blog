const jwt = require("jsonwebtoken");
const secretKey = process.env.JWT_SECRET || "dev_secret_change_me";
const Users = require("../models/user.js");
const authentication = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || typeof authHeader !== "string") {
      return res.status(401).json({ status: 401, message: "Missing auth token" });
    }

    // Supports both raw token and `Bearer <token>` formats.
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;
    if (!token || token === "null" || token === "undefined") {
      return res.status(401).json({ status: 401, message: "Invalid auth token" });
    }

    const verifyToken = jwt.verify(token, secretKey);
    const rootUser = await Users.findOne({ _id: verifyToken._id });
    if (!rootUser) {
      return res.status(422).json({ error: "user not found" });
    }
    req.token = token;
    req.rootUser = rootUser;
    req.userId = rootUser._id;
    next();
  } catch (_error) {
    res.status(401).json({ status: 401, message: "UnAuthorise User" });
  }
};
module.exports = authentication;
