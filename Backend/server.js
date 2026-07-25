require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./DB/db");
const authRouter = require("./routes/auth.routes");
const clientRouter = require("./routes/client.routes");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/leads", clientRouter);

pool
  .query("SELECT 1")
  .then(() => console.log("Database connected"))
  .catch((err) => {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is listening on PORT ${PORT}...`);
});
