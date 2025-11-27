/* eslint-disable no-console */
require('dotenv').config();
const mongoose = require('mongoose');
const readline = require('readline');
const userService = require('../services/userService');
const { ADMIN_EMAILS, MONGO_URI } = require('../config');
const bcrypt = require('bcrypt');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    if (!hidden) {
      rl.question(question, (answer) => resolve(answer.trim()));
    } else {
      const stdin = process.openStdin();
      process.stdin.on('data', char => {
        char = char + '';
        switch (char) {
          case '\n':
          case '\r':
          case '\u0004':
            process.stdout.write('\n');
            stdin.pause();
            break;
          default:
            process.stdout.write('\x1B[2K\x1B[200D' + question + Array(rl.line.length + 1).join('*'));
            break;
        }
      });
      rl.question(question, (value) => {
        rl.history = rl.history.slice(1);
        resolve(value);
      });
    }
  });
}

async function main() {
  if (!MONGO_URI) {
    console.error('❌ MONGO_URI is not set.');
    process.exit(1);
  }

  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  const email = (await ask('Admin email: ')).toLowerCase();
  const username = await ask('Admin username: ');
  const password = await ask('Admin password: ', true);

  if (!email || !username || !password) {
    console.error('❌ All fields are required.');
    process.exit(1);
  }

  const existingUser = await userService.findUserByEmail(email);
  if (existingUser) {
    console.error('❌ Email already exists.');
    process.exit(1);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await userService.createUser({
    username,
    email,
    password: hashedPassword,
    verified: true,
    role: 'admin'
  });

  if (!ADMIN_EMAILS.includes(email)) {
    console.warn('⚠️  Reminder: add this email to ADMIN_EMAILS env if you want auto-admin promotion.');
  }

  console.log('✅ Admin account created successfully.');
  rl.close();
  await mongoose.disconnect();
  process.exit(0);
}

main().catch(async (error) => {
  console.error('❌ Failed to create admin:', error);
  rl.close();
  await mongoose.disconnect();
  process.exit(1);
});


