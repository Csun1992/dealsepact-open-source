import NextAuth from "next-auth";

import { authConfig } from "./config";

const { auth: _auth, handlers, signIn, signOut } = NextAuth(authConfig);

async function auth() {
  const session = await _auth();
  return session;
}

export { auth, handlers, signIn, signOut };
