import nodemailer from "nodemailer";
import { config } from "./config.mjs";

let transporter = null;

function getTransporter() {
  if (!config.smtp.host || !config.smtp.user || !config.smtp.pass) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
    });
  }
  return transporter;
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendInquiryNotification(inquiry) {
  const mailer = getTransporter();
  if (!mailer) {
    console.log(`[mailer] SMTP not configured — skipped notification for inquiry ${inquiry.id}`);
    return;
  }

  try {
    await mailer.sendMail({
      from: config.smtp.from,
      to: config.smtp.notifyEmail,
      replyTo: inquiry.email,
      subject: `[Zavix Lead] ${inquiry.projectType} — ${inquiry.name} (${inquiry.budget})`,
      html: `
        <h2>New Project Inquiry (${escapeHtml(inquiry.id)})</h2>
        <p><strong>Name:</strong> ${escapeHtml(inquiry.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(inquiry.email)}</p>
        <p><strong>Company:</strong> ${escapeHtml(inquiry.company || "N/A")}</p>
        <p><strong>Project Type:</strong> ${escapeHtml(inquiry.projectType)}</p>
        <p><strong>Budget:</strong> ${escapeHtml(inquiry.budget)}</p>
        <p><strong>Capabilities Deck Requested:</strong> ${inquiry.requestCapabilitiesDeck ? "Yes" : "No"}</p>
        <p><strong>Attachments:</strong> ${inquiry.attachments?.length || 0} file(s)</p>
        <hr />
        <p style="white-space:pre-wrap">${escapeHtml(inquiry.message)}</p>
        <hr />
        <p><a href="${config.siteUrl}/admin">Open Zavix Admin Portal</a></p>
      `,
    });
  } catch (err) {
    console.error("[mailer] Failed to send inquiry notification:", err.message);
  }
}

export async function sendApplicationNotification(app) {
  const mailer = getTransporter();
  if (!mailer) {
    console.log(`[mailer] SMTP not configured — skipped notification for application ${app.id}`);
    return;
  }

  try {
    await mailer.sendMail({
      from: config.smtp.from,
      to: config.smtp.notifyEmail,
      replyTo: app.email,
      subject: `[Zavix Careers] ${app.role} — ${app.fullName}`,
      html: `
        <h2>New Career Application (${escapeHtml(app.id)})</h2>
        <p><strong>Candidate:</strong> ${escapeHtml(app.fullName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(app.email)}</p>
        <p><strong>Role:</strong> ${escapeHtml(app.role)}</p>
        <p><strong>Experience:</strong> ${escapeHtml(app.experience || "N/A")}</p>
        <p><strong>Portfolio:</strong> ${escapeHtml(app.portfolioUrl || "N/A")}</p>
        <p><strong>Resume File:</strong> ${escapeHtml(app.resumeName)}</p>
        ${app.coverLetter ? `<hr /><p style="white-space:pre-wrap">${escapeHtml(app.coverLetter)}</p>` : ""}
        <hr />
        <p><a href="${config.siteUrl}/admin">Review in Zavix Admin Portal</a></p>
      `,
    });
  } catch (err) {
    console.error("[mailer] Failed to send application notification:", err.message);
  }
}
