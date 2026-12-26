import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
// import bcrypt from "bcryptjs";
const prisma = new PrismaClient();


export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            id: "credentials",
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "text" }, // this rwo field are given by next auth from client sign-in_form as input
                password: { label: "Password", type: "password" },
            },
            async authorize(credential: any): Promise<any> { // create custom authorization fun 
                try {
                    // console.log("Credential : ",credential)
                    const user = await prisma.users.findUnique({
                        where: {
                            email: credential.identifier   // this credential (nextAuth) give input email from frontend
                        },
                        include: {
                            managedStore: {
                                select: { id: true },
                            },
                        },
                    }); 

                    if (!user) { // if we not find input email in db 
                        throw new Error("The email or password you entered is incorrect. Please try again.");
                    }
                    if (!user.isEmailVerified) { // if email find but email not verify 
                        throw new Error("The email or password you entered is incorrect. Please try again.");
                    }

                    // const isPasswordMatch = await bcrypt.compare(credential.password, user.password);
                    const isPasswordMatch = await credential.password === user.password;
                    if (isPasswordMatch) { // if password match 
                        return {
                            ...user,
                            storeId: user.managedStore?.id ?? null,
                        }; // this return to authOptions
                    } else {
                        throw new Error("The email or password you entered is incorrect. Please try again.");
                    }

                } catch (error: any) {
                    throw new Error(error);
                }
            },

        }),
    ],
    callbacks: {
        async jwt({ token, user }) { // this token not contain much information so 
            if (user) {
                // we insert some other information from user(return from authorize fun) inside token and session
                // but we not insert other data type into token(nextAuth's)
                token.id = user.id.toString(); // so we need to modify next-auth interface User. In /src/types/next.auth.d.ts
                token.username = user.username;
                token.isEmailVerified = user.isEmailVerified;
                token.role = user.role;
                token.storeId = (user as any).storeId ?? null;
            }
            return token;
        },
        async session({ session, token }) {
            if (token) {
                session.user.id = token.id as string;
                session.user.username = token.username as string;
                session.user.isEmailVerified = token.isEmailVerified as boolean;
                session.user.role = token.role as string;
                session.user.storeId = (token.storeId as string | null | undefined) ?? null;
            }
            return session;
        }
    },
    pages: {
        signIn: '/sign-in'
    },
    session: {
        strategy: 'jwt'
    },
    secret: process.env.NEXTAUTH_SECRET,
} 