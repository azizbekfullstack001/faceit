const jwt = require('jsonwebtoken');

// Stream API Secret
const API_SECRET = '5v73v536ghfazh7f4ah5k7jq87me9hezxskfeg6cq6g2rvkedaza8469nar9295r';

// User ID uchun token generatsiya qilish
const userId = process.argv[2] || 'demo-user';

const token = jwt.sign(
  {
    user_id: userId,
  },
  API_SECRET,
  {
    algorithm: 'HS256',
    noTimestamp: true,
  }
);

console.log(`\nUser ID: ${userId}`);
console.log(`Token: ${token}\n`);
