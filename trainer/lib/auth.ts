// Autenticación del trainer con la cuenta de ATR (usuarios de WordPress).
// Fase 1: sesión propia del subdominio (mismo usuario y contraseña que en
// atrpoker.com, pero se inicia sesión por separado). La fase 2 (sesión
// compartida con cookie .atrpoker.com) requiere cambiar también el sitio
// principal y queda para cuando ATR lo autorice.
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { wpLogin, wpUsuarioActual } from "./wordpress";

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [
    Credentials({
      name: "Cuenta ATR",
      credentials: {
        username: { label: "Usuario o email", type: "text" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        const username = typeof credentials?.username === "string" ? credentials.username.trim() : "";
        const password = typeof credentials?.password === "string" ? credentials.password : "";
        if (!username || !password) return null;

        const jwt = await wpLogin(username, password);
        if (!jwt?.token) return null;
        const usuario = await wpUsuarioActual(jwt.token);
        if (!usuario) return null;

        return {
          id: String(usuario.id),
          name: usuario.name,
          email: jwt.user_email,
          image: usuario.avatar_urls?.["96"] ?? null,
          wpToken: jwt.token,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.wpToken = (user as { wpToken?: string }).wpToken;
      return token;
    },
    session({ session, token }) {
      // El wpToken queda en el JWT cifrado; a la sesión del cliente solo va el id.
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
  pages: { signIn: "/ingresar", error: "/ingresar" },
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
});
