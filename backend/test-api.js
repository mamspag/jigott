const jwt = require('jsonwebtoken');
require('dotenv').config();

async function main() {
  const token = jwt.sign({ id: 1, role: 'ADMIN' }, process.env.JWT_SECRET || 'supersecret_fallback_key');
  try {
    const response = await fetch('http://localhost:5001/api/admin/products/85', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("Status:", response.status);
    const text = await response.text();
    console.log("Data:", text);
  } catch (err) {
    console.error("Fetch Error:", err);
  }
}
main();
