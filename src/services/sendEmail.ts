"use server"

import axios from "axios"

const emailSendUrl = process.env.SENDMAILURL;

export const sendEmail = async (to: string, subject: string, html: string) => {
    try {
        const res = await axios.post(emailSendUrl!, {
            to,
            subject,
            html,
            admin: process.env.SENDMAILADMINPASSWORD,
        });
        return res.data;
    } catch (error) {
        return false;
    }
}

