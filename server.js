const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const db = require("./db");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Test route
app.get("/", (req, res) => {
  res.send("Server is running");
});

// CREATE contact
app.post("/api/contacts", (req, res) => {
  const { name, email, phone } = req.body;

  if (!name || !email || !phone) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const sql = "INSERT INTO contacts (name, email, phone) VALUES (?, ?, ?)";
  db.run(sql, [name, email, phone], function (err) {
    if (err) {
      return res.status(400).json({ error: "Email already exists" });
    }
    res.status(201).json({ id: this.lastID });
  });
});

// READ all contacts
app.get("/api/contacts", (req, res) => {
  db.all("SELECT * FROM contacts", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// READ single contact
app.get("/api/contacts/:id", (req, res) => {
  db.get(
    "SELECT * FROM contacts WHERE id = ?",
    [req.params.id],
    (err, row) => {
      if (!row) return res.status(404).json({ error: "Contact not found" });
      res.json(row);
    }
  );
});

// UPDATE contact
app.put("/api/contacts/:id", (req, res) => {
  const { name, email, phone } = req.body;

  db.run(
    `UPDATE contacts 
     SET name=?, email=?, phone=?, updated_at=CURRENT_TIMESTAMP 
     WHERE id=?`,
    [name, email, phone, req.params.id],
    function () {
      if (this.changes === 0)
        return res.status(404).json({ error: "Contact not found" });
      res.json({ message: "Contact updated successfully" });
    }
  );
});

// DELETE contact
app.delete("/api/contacts/:id", (req, res) => {
  db.run(
    "DELETE FROM contacts WHERE id=?",
    [req.params.id],
    function () {
      if (this.changes === 0)
        return res.status(404).json({ error: "Contact not found" });
      res.json({ message: "Contact deleted successfully" });
    }
  );
});

// Start server
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});