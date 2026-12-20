import { sendEmail } from "@/services/sendEmail";
import { PrismaClient } from "@prisma/client";

/// /api/sign-up
export async function POST(request: Request) {
    // console.log(await request.json());
    const { name, email, password } = await request.json();
    if (!name || !email || !password) {
        return Response.json({ success: false, message: "All field require" }, { status: 401 });
    }
    try {
        const prisma = new PrismaClient();
        const userExist = await prisma.users.findUnique({
            where: {
                email,
                // isEmailVerified: true
            }
        });

        // const hashPassword = await bcrypt.hash(password, 10);
        const hashPassword = password;
        const expireAt = new Date();
        expireAt.setHours(expireAt.getHours() + 1);
        const verificationOtp = Math.floor(100000 + Math.random() * 900000).toString();

        if (userExist) {
            if (userExist?.isEmailVerified) {
                return Response.json({ success: false, message: "An user in this email already exist." }, { status: 401 });
            }
            else {
                const updateUser = await prisma.users.update({
                    where: {
                        email
                    },
                    data: {
                        name,
                        password,
                        verificationOtp,
                        verifyCodeExpire: expireAt.toISOString(),
                    }
                });
            }
        }
        else {
            const newUser = await prisma.users.create({
                data: {
                    name,
                    email,
                    password,
                    verificationOtp,
                    verifyCodeExpire: expireAt.toISOString(),
                }
            });
        }


        // console.log("Verification Code : ", verificationOtp);

        const res = await sendEmail(email,
            "Verify your email",
            `   <!DOCTYPE html>
                <html>
                  <head>
                    <meta charset="UTF-8">
                    <title>Verify Your Email</title>
                  </head>
                  <body style="font-family: Arial, sans-serif; background: #f9f9f9; padding: 20px; margin: 0;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 500px; margin: auto; background: #ffffff; border-radius: 8px; padding: 20px;">
                      <tr>
                        <td style="text-align: center;">
                          <h2 style="color: #333;">Email Verification</h2>
                          <p style="font-size: 22px; font-weight: bold; color: #222; letter-spacing: 2px;">${verificationOtp}</p>
                          <p style="font-size: 12px; color: #888;">This code expires in 1 hour.</p>
                        </td>
                      </tr>
                    </table>
                  </body>
                </html>

        `);


        if (!res) {
            return Response.json({ success: false, message: "Failed to send verification email." }, { status: 500 });
        }



        return Response.json(
            { success: true, message: "Registration successful! A verification email has been sent to your email address." },
            { status: 201 }
        );

    } catch (error) {
        console.log("Signup error", error);
        return Response.json({ success: false, message: "Signup error" }, { status: 401 });
    }
}

/// fresh_next=# update users set "isEmailVerified" = true where email='susantasamanta0708@gmail.com';




