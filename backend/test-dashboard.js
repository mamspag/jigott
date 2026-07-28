const axios = require('axios');
const jwt = require('jsonwebtoken');
require('dotenv').config();

async function main() {
  const token = jwt.sign({ id: 1, role: 'ADMIN' }, process.env.JWT_SECRET || 'supersecret_fallback_key');
  try {
    const res = await axios.get('http://localhost:5001/api/admin/dashboard-stats', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("Success:", JSON.stringify(res.data, (key, value) =>
      typeof value === 'bigint' ? value.toString() : value
    ));
  } catch (err) {
    console.error("Error Status:", err.response ? err.response.status : err.message);
    console.error("Error Data:", err.response ? err.response.data : '');
  }
}
main();
