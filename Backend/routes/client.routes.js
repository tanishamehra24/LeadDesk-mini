const express = require("express");
const pool = require("../DB/db");
const router = express.Router();
const {requireAuth} = require("../middlewares/auth");


//To create leads with server side validation
router.post("/", async (req, res) => {
  const {name, email, budget_range, message} = req.body;

  //server-side validation
  const errors = {};
  if (!name || name.trim().length < 2)
    errors.name = "Name must be atleast 2 or more characters";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    errors.email = "Enter a valid email";
  if (!budget_range) errors.budget_range = "Select a budget range";
  if (!message || message.trim().length < 10)
    errors.message = "Message must be more than 10 characters";

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({errors});
  }

  try {
    //if there are no errors insert the values into the leads table
    const result = await pool.query(
      `INSERT INTO leads (name, email, budget_range, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id, created_at`,
      [name.trim(), email.trim().toLowerCase(), budget_range, message.trim()],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.log(error);
    res.status(500).json({error: error.message});
  }
});

//to get the leads for Admin, with search and status filter
router.get('/', requireAuth, async (req, res) => {
  const { search = '', status = '' } = req.query;
  const conditions = [];
  const values = [];

  if (search) {
    values.push(`%${search.toLowerCase()}%`);
    conditions.push(`(LOWER(name) LIKE $${values.length} OR LOWER(email) LIKE $${values.length})`);
  }
  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const result = await pool.query(
      `SELECT * FROM leads ${where} ORDER BY created_at DESC`,
      values
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

// ADMIN — update a lead's status
router.patch('/:id/status', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['New', 'Contacted', 'Closed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value' });
  }

  try {
    const result = await pool.query(
      `UPDATE leads SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update status' });
  }
});



module.exports = router;
