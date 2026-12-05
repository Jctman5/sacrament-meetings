import { neon } from '@neondatabase/serverless';

export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set. Run `vercel env pull .env.local`.');

  const sql = neon(url);
  const rows = (await sql`
    SELECT id, name, email, password_hash AS "passwordHash"
    FROM users
    WHERE email = ${email.trim().toLowerCase()}
  `) as unknown as User[];
  return rows[0];
}
