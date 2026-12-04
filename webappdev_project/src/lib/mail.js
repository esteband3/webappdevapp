import "server-only";
import nodemailer from "nodemailer";

// Returns false if the code was printed in the terminal instead of emailed.
export async function sendSecurityCode(email, code, minutes) {
  if (!process.env.SMTP_URL) {
    if (process.env.NODE_ENV === "production") throw new Error("SMTP_URL is not set.");
    console.log(`[dev] SMTP_URL is not set. Security code: ${code}`);
    return false;
  }
  await nodemailer.createTransport(process.env.SMTP_URL).sendMail({
    from: process.env.MAIL_FROM,
    to: email,
    subject: "Your Smart Children security code",
    text: `Your security code is ${code}. It expires in ${minutes} minutes.\n\nIf you did not try to log in, change your password.`,
  });
  return true;
}
