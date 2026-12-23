import nodemailer from "nodemailer";
import { Resend } from "resend";

export interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType?: string;
  }>;
}

export interface OrgSmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  fromName: string;
  fromEmail: string; // the address the org signs in to SMTP with
}

function createTransporter(config: OrgSmtpConfig) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
}

class EmailService {
  // False until a real Resend key is set (AWS may hold a placeholder), so callers
  // can say email is unavailable instead of claiming a message was sent.
  isConfigured(): boolean {
    return !!process.env.RESEND_API_KEY?.startsWith("re_");
  }

  // Send using org-specific SMTP (for tax letters sent from org's own email)
  async sendEmailWithOrgConfig(options: EmailOptions, orgConfig: OrgSmtpConfig): Promise<boolean> {
    try {
      const transporter = createTransporter(orgConfig);
      const from = `"${orgConfig.fromName}" <${orgConfig.fromEmail}>`;

      await transporter.sendMail({
        from,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html || options.text,
        attachments: options.attachments,
      });

      console.log(`✅ Email sent from ${orgConfig.fromEmail} to ${options.to}`);
      return true;
    } catch (error) {
      console.error("❌ Failed to send email with org SMTP:", error);
      throw error;
    }
  }

  // Test org SMTP credentials
  async testOrgSmtp(orgConfig: OrgSmtpConfig): Promise<void> {
    const transporter = createTransporter(orgConfig);
    await transporter.verify();
  }

  // Send using Resend (for verification emails etc.)
  async sendEmail(options: EmailOptions): Promise<boolean> {
    if (!this.isConfigured()) {
      // The body holds sign-in links, so only print it on a developer's machine
      if (process.env.NODE_ENV === "development") {
        console.log(`\n📧 Email not sent (Resend not configured)\nTo: ${options.to}\nSubject: ${options.subject}\n${options.text}\n`);
      } else {
        console.warn("Email not sent: Resend is not configured");
      }
      return false;
    }

    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const from = `DonorTrack <noreply@donortrackapp.com>`;

      // Resend reports failures in `error` rather than throwing
      const { error } = await resend.emails.send({
        from,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html || options.text,
      });
      if (error) throw error;

      console.log("✅ Email sent");
      return true;
    } catch (error) {
      console.error("❌ Failed to send email:", error);
      throw new Error("Failed to send email");
    }
  }
}

export const emailService = new EmailService();
