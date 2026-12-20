import nodemailer from "nodemailer";
import env from "../../config/env.js";

let transporter = null;

const getTransporter= () => {
    if(transporter){
        return transporter;
    }
    if(!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS){
        throw new error("Email is not configured. Add SMTP_HOST, SMTP_USER and SMTP_PASS to server/.env");
    }
    transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port : env.SMTP_PORT,
        secure : env.SMTP_PORT === 465,
        auth : {
            user : env.SMTP_USER,
            pass : env.SMTP_PASS,
        },
    });
    return transporter;
}

export const sendEmail = async ({to,subject,text,html}) => {
    const info = await getTransporter().sendMail({
        from : env.EMAIL_FROM,
        to,
        subject,
        text,
        html,
    });
    return info.messageId;
};