const axios = require('axios');
const jwt = require('jsonwebtoken');
const FormData = require('form-data');
const fs = require('fs');
require('dotenv').config();

async function main() {
  const token = jwt.sign({ id: 1, role: 'ADMIN' }, process.env.JWT_SECRET || 'supersecret_fallback_key');
  
  // Create a dummy image file
  fs.writeFileSync('dummy.jpg', 'fake image data');

  const formData = new FormData();
  formData.append('image', fs.createReadStream('dummy.jpg'));

  try {
    const res = await axios.post('http://localhost:5001/api/admin/upload', formData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        ...formData.getHeaders()
      }
    });
    console.log("Upload Success:", res.data);
  } catch (err) {
    console.error("Upload Error:", err.response ? err.response.data : err.message);
  }
}
main();
