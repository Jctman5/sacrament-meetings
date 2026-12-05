import type { NextAuthConfig } from 'next-auth';

// Safe to run in the proxy: no bcrypt, no database calls.
export const authConfig = {
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const path = nextUrl.pathname;

      // The meetings management area: create and edit forms.
      const isProtected = path === '/meetings/new' || /^\/meetings\/[^/]+\/edit/.test(path);

      if (isProtected) return isLoggedIn; // false redirects to /login

      // Signed-in users do not need the login page.
      if (isLoggedIn && path === '/login') {
        return Response.redirect(new URL('/meetings', nextUrl));
      }

      return true;
    },
  },
  providers: [], // added in auth.ts
} satisfies NextAuthConfig;
