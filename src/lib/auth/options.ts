import "server-only";

import NextAuth, { CredentialsSignin } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { deleteCookie, getCookie } from "./actions";

const BACKEND_URL = process.env.NEXT_PUBLIC_ATRIA_BACKEND_URL;

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google,
    Credentials({
      credentials: {
        fullName: { label: "Full Name", type: "text" },
        emailOrPhone: { label: "Email or Phone", type: "text" },
        value: { label: "Value of email or phone", type: "text" },
        authType: { label: "Auth Type", type: "text" },
        guestId: { label: "Guest ID", type: "text" },
        storeNo: { label: "Store No", type: "string" },
      },
      async authorize(credentials) {
        if (
          !credentials?.emailOrPhone ||
          !credentials?.authType ||
          !credentials?.guestId ||
          !credentials?.storeNo
        ) {
          return null;
        }

        if (credentials.authType === "Register" && !credentials.fullName) {
          throw new CredentialsSignin(
            "Nama lengkap wajib diisi untuk mendaftar."
          );
        }

        try {
          const backendAuthUrl = `${BACKEND_URL}/auth/login`;

          const res = await fetch(backendAuthUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fullName: credentials?.fullName || "",
              emailOrPhone: credentials?.emailOrPhone,
              value: credentials?.value,
              authType: credentials?.authType,
              guestId: credentials?.guestId,
              storeNo: credentials?.storeNo,
            }),
          });

          const data = await res.json();

          if (!res.ok || !data.success) {
            throw new CredentialsSignin(
              data.message || "Terjadi kesalahan pada server."
            );
          }

          const user = data.user;
          const access_token = data.access_token;

          if (user) {
            return {
              id: user.mu_id,
              uuid: user.mu_user_uuid,
              name: user.mu_full_name,
              email: user.mu_email,
              image: user.mu_profile_picture,
              accessToken: access_token,
            };
          }

          return null;
        } catch (error) {
          if (error instanceof CredentialsSignin) {
            throw error;
          }
          throw new CredentialsSignin(
            "Tidak dapat terhubung ke server otentikasi."
          );
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },
  callbacks: {
    async signIn({ user, account }: any) {
      if (account?.provider === "google") {
        const guestId = await getCookie("guest-id-oauth");
        const storeNo = await getCookie("store-no-oauth");
        try {
          const res = await fetch(`${BACKEND_URL}/auth/login-with-oauth`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userData: {
                name: user.name,
                email: user.email,
                picture: user.image,
              },
              guestId: guestId?.value,
              storeNo: String(storeNo),
              token: account.id_token,
            }),
          });

          if (!res.ok) return false;
          const data = await res.json();
          user.id = data.user.mu_id;
          user.uuid = data.user.mu_user_uuid;
          user.accessToken = data.access_token;
          await deleteCookie("guest-id-oauth");
          await deleteCookie("store-no-oauth");
        } catch (error) {
          await deleteCookie("guest-id-oauth");
          await deleteCookie("store-no-oauth");
          console.error("Google Sign-In Error:", error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user }: any) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
        token.uuid = user.uuid;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    async session({ session, token }: any) {
      session.user = {
        id: token.id as string,
        name: token.name,
        email: token.email,
        image: token.picture,
        uuid: token.uuid as string,
      };
      session.accessToken = token.accessToken as string;
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  trustHost: true,
});
