import nodemailer from 'nodemailer';
import { env } from './env';

const createTransporter = () => {
  return nodemailer.createTransport({
    host: env.emailHost,
    port: env.emailPort,
    secure: env.emailPort === 465,
    auth: {
      user: env.emailUser,
      pass: env.emailPassword,
    },
  });
};

export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
}) {
  const transporter = createTransporter();
  try {
    const info = await transporter.sendMail({
      from: env.emailFrom,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: String(error) };
  }
}
