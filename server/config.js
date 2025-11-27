
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const SMTP_AUTH_EMAIL = process.env.SMTP_AUTH_EMAIL;
const SMTP_AUTH_PASSWORD_EMAIL = process.env.SMTP_AUTH_PASSWORD_EMAIL;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const PORT = process.env.PORT || 3000;
const BACKEND_URL = process.env.BACKEND_URL || `http://localhost:${PORT}`;
const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://hieuanubis3174_db_user:hnZwVH3T1ETpfkyn@cluster0.ujnokyl.mongodb.net/weddingdb?retryWrites=true&w=majority';
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '')
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

module.exports = {
  JWT_SECRET,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  SMTP_AUTH_EMAIL,
  SMTP_AUTH_PASSWORD_EMAIL,
  FRONTEND_URL,
  PORT,
  BACKEND_URL,
  MONGO_URI,
  ADMIN_EMAILS
};
