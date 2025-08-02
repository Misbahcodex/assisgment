const mysql = require("mysql2");

// Create MySQL connection
const connection = mysql.createConnection({
  host: "localhost", // MySQL server
  user: "root", // MySQL username
  password: "misbah", // MySQL password
  database: "sql_form", // Database name
});

// Connect to MySQL
connection.connect((err) => {
  if (err) {
    console.error(" Database connection failed: " + err.stack);
    return;
  }
  console.log(" Connected to MySQL database: sql_form");

  // Create the users table for authentication if it doesn't exist
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_name VARCHAR(50) NOT NULL,
      email VARCHAR(100) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      email_verified BOOLEAN DEFAULT FALSE,
      verification_token VARCHAR(255),
      reset_token VARCHAR(255),
      reset_token_expires DATETIME,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `;

  connection.query(createTableQuery, (err) => {
    if (err) {
      console.error(" Error creating users table:", err);
    } else {
      console.log(" Users table is ready.");
    }
  });
});

module.exports = connection;
