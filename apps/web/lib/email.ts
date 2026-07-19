import nodemailer from 'nodemailer';
import { env } from '../config/env';

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: env.emailHost || process.env.EMAIL_HOST,
    port: env.emailPort || parseInt(process.env.EMAIL_PORT || '465'),
    secure: (env.emailPort || parseInt(process.env.EMAIL_PORT || '465')) === 465, // true for 465, false for other ports
    auth: {
      user: env.emailUser || process.env.EMAIL_USER,
      pass: env.emailPassword || process.env.EMAIL_PASSWORD,
    },
  });
};

// Email templates
const emailTemplates = {
  // Order confirmation email
  orderConfirmation: (orderNumber: string, customerName: string) => ({
    subject: `Order Confirmed - ${orderNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1B4332;">Order Confirmed!</h2>
        <p>Dear ${customerName},</p>
        <p>Your order <strong>${orderNumber}</strong> has been confirmed successfully.</p>
        <p>Thank you for choosing Srimaccafes!</p>
        <p style="color: #D4880F;">Sip. Bite. Enjoy.</p>
      </div>
    `,
  }),

  // Logo approval email
  logoApproval: (orderNumber: string, status: 'approved' | 'rejected', note?: string) => ({
    subject: `Logo Artwork ${status.charAt(0).toUpperCase() + status.slice(1)} - ${orderNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: ${status === 'approved' ? '#16A34A' : '#DC2626'};">
          Logo Artwork ${status.charAt(0).toUpperCase() + status.slice(1)}
        </h2>
        <p>Your logo artwork for order <strong>${orderNumber}</strong> has been ${status}.</p>
        ${note ? `<p><strong>Note:</strong> ${note}</p>` : ''}
        <p>Thank you for choosing Srimaccafes!</p>
      </div>
    `,
  }),

  // B2B account credentials email
  b2bCredentials: (email: string, tempPassword: string) => ({
    subject: 'Your B2B Account Credentials',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1B4332;">Your B2B Account is Ready!</h2>
        <p>Your B2B account has been created successfully.</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Temporary Password:</strong> ${tempPassword}</p>
        <p>Please log in and change your password immediately.</p>
        <p>Thank you for choosing Srimaccafes!</p>
      </div>
    `,
  }),

  // Order status update email
  orderStatusUpdate: (orderNumber: string, status: string) => ({
    subject: `Order Status Update - ${orderNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1B4332;">Order Status Update</h2>
        <p>Your order <strong>${orderNumber}</strong> status has been updated to: <strong>${status}</strong></p>
        <p>Thank you for choosing Srimaccafes!</p>
      </div>
    `,
  }),
};

// Helper functions for email operations
export const emailHelpers = {
  // Send an email
  async sendEmail(options: {
    to: string;
    subject: string;
    html: string;
    cc?: string[];
    bcc?: string[];
  }) {
    const transporter = createTransporter();
    
    try {
      const info = await transporter.sendMail({
        from: env.emailFrom || process.env.EMAIL_FROM,
        to: options.to,
        cc: options.cc,
        bcc: options.bcc,
        subject: options.subject,
        html: options.html,
      });
      
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Email send error:', error);
      return { success: false, error };
    }
  },

  // Send order confirmation email
  async sendOrderConfirmation(orderNumber: string, customerEmail: string, customerName: string) {
    const template = emailTemplates.orderConfirmation(orderNumber, customerName);
    return await this.sendEmail({
      to: customerEmail,
      ...template,
    });
  },

  // Send logo approval/rejection email
  async sendLogoStatusUpdate(
    orderNumber: string,
    customerEmail: string,
    status: 'approved' | 'rejected',
    note?: string
  ) {
    const template = emailTemplates.logoApproval(orderNumber, status, note);
    return await this.sendEmail({
      to: customerEmail,
      ...template,
    });
  },

  // Send B2B credentials email
  async sendB2BCredentials(email: string, tempPassword: string) {
    const template = emailTemplates.b2bCredentials(email, tempPassword);
    return await this.sendEmail({
      to: email,
      ...template,
    });
  },

  // Send order status update email
  async sendOrderStatusUpdate(orderNumber: string, customerEmail: string, status: string) {
    const template = emailTemplates.orderStatusUpdate(orderNumber, status);
    return await this.sendEmail({
      to: customerEmail,
      ...template,
    });
  },

  // Test email configuration
  async testConnection() {
    const transporter = createTransporter();
    try {
      await transporter.verify();
      return { success: true, message: 'Email server is ready' };
    } catch (error) {
      console.error('Email connection error:', error);
      return { success: false, error };
    }
  },
};

export default createTransporter;