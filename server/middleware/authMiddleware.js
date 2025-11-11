const jwt = require("jsonwebtoken");

/**
 * Middleware pentru validarea tokenului JWT
 * Acceptă atât TOKEN_SECRET cât și JWT_SECRET, pentru compatibilitate.
 */
const verifyToken = (req, res, next) => {
  const bearerToken = req.headers["authorization"];

  if (!bearerToken) {
    return res
      .status(401)
      .json({ success: false, message: "Lipsește antetul de autorizare." });
  }

  const token = bearerToken.split(" ")[1];
  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Token inexistent." });
  }

  // 🔹 încearcă verificarea cu TOKEN_SECRET, apoi cu JWT_SECRET
  try {
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.TOKEN_SECRET);
    } catch (e) {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    }

    if (!decoded || !decoded.id) {
      return res
        .status(403)
        .json({ success: false, message: "Token invalid sau corupt." });
    }

    // ✅ Setăm datele în request
    req.userId = decoded.id;
    req.userRole = decoded.role;

    next();
  } catch (err) {
    console.error("❌ Eroare la verificarea tokenului:", err.message);
    res.status(403).json({ success: false, message: "Token invalid." });
  }
};

/**
 * Middleware pentru restricționare acces doar la admini
 */
const isAdmin = (req, res, next) => {
  if (req.userRole !== "admin") {
    return res
      .status(403)
      .json({ success: false, message: "Acces interzis — doar adminii pot accesa această rută." });
  }
  next();
};

module.exports = { verifyToken, isAdmin };
