const jwt = require('jsonwebtoken');

function generateToken(data) {
  return jwt.sign(
    {
      id: data.id,
      role: data.role || 'user'
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '7d'
    }
  );
}

module.exports = { generateToken };
