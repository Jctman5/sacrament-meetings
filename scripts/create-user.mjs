// Creates (or updates) a leader account with a bcrypt-hashed password.
// Usage (PowerShell):
//   node --env-file=.env.local scripts/create-user.mjs "leader@example.com" "a-strong-password" "Bishop Larsen"
import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';

const [, , email, password, ...nameParts] = process.argv;

if (!email || !password) {
  console.error('Usage: node --env-file=.env.local scripts/create-user.mjs <email> <password> [name]');
  process.exit(1);
}
if (password.length < 6) {
  console.error('Password must be at least 6 characters.');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is missing. Run `vercel env pull .env.local` first.');
  process.exit(1);
}

const name = nameParts.join(' ') || 'Ward Leader';
const sql = neon(process.env.DATABASE_URL);

await sql`
  CREATE TABLE IF NOT EXISTS users (
    id            SERIAL       PRIMARY KEY,
    name          VARCHAR(255) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL
  )
`;

const hash = await bcrypt.hash(password, 10);
await sql`
  INSERT INTO users (name, email, password_hash)
  VALUES (${name}, ${email.trim().toLowerCase()}, ${hash})
  ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash
`;

console.log(`Saved user ${email.trim().toLowerCase()}`);
