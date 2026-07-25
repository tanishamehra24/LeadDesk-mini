const express = require("express");
const router = express.Router();
const pool = require("../DB/db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

//login route
router.post("/login", async (req, res) => {
  const {email, password} = req.body;

  if (!email || !password) {
    //if email and password are not provided
    return res.status(401).json({error: "Email and password are required"});
  }

  //Extract the email and password from admin table
  const result = await pool.query(
    "SELECT * FROM admin_users WHERE email = $1",
    [email.trim().toLowerCase()],
  );
  const admin = result.rows[0];

  if (!admin) {
    //show error if it is not returned
    return res.status(401).json({error: "Invalid email or password"});
  }
  console.log(
    "Login attempt:",
    JSON.stringify(email),
    JSON.stringify(password),
  );
  //compare input password with the hashed password in admin table
  const passwordMatch = await bcrypt.compare(password, admin.password_hash);
  if (!passwordMatch) {
    return res.status(401).json({error: "Invalid credentials"});
  }
  //If password matches, assign the token with payload, jwt key, expiry time
  const token = jwt.sign(
    {id: admin.id, email: admin.email},
    process.env.JWT_SECRET,
    {expiresIn: "18h"},
  );

  res.json({token});
});

module.exports = router;
