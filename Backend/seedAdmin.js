require("dotenv").config();
const bcrypt = require("bcryptjs");
const pool = require("./DB/db");

async function seed() {
  const email =process.env.ADMIN_EMAIL;;
  const plainPassword =process.env.ADMIN_PASSWORD;;
  console.log("Seeding with:", JSON.stringify(email), JSON.stringify(plainPassword));

  const hash = await bcrypt.hash(plainPassword, 10);

  await pool.query(
    `INSERT INTO admin_users (email, password_hash)
     VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET password_hash = $2`,
    [email.toLowerCase(), hash],
  );

  console.log(`Admin created: ${email}`);
  process.exit(0);
}

seed();
