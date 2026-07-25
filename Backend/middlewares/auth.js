const jwt = require("jsonwebtoken");


//middleware to validate token before any public request
function requireAuth(req, res, next) {
  const header = req.headers.authorization; //get the token from header

  if (!header || !header.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({error: "Missing or invalid authorization header"});
  }

  const token = header.split(" ")[1]; //extract the token

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET); //verify the token with the secret key
    req.admin = payload; // now available to any route that uses this middleware
    next();
  } catch (err) {
    return res.status(401).json({error: "Invalid or expired token"});
  }
}

module.exports = {requireAuth};
