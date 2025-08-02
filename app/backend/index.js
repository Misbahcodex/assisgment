const express = require("express");
const cors = require("cors");
const db = require("./db"); // Import connection
const authRoutes = require("./routes/auth");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api", authRoutes);

// Example route to fetch all rows from a table
app.get("/users", (req, res) => {
  db.query("SELECT * FROM users", (err, results) => {
    if (err) throw err;
    res.json(results);
  });
});

app.listen(4000, () => {
  console.log("Server is running on port 4000");
});
