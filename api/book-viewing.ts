import type { IncomingMessage, ServerResponse } from 'node:http';
import nodemailer from 'nodemailer';

interface BookingPayload {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  preferredDate?: unknown;
  residenceLabel?: unknown;
  message?: unknown;
}

type VercelRequest = IncomingMessage & {
  body?: unknown;
};

const MAX_BODY_BYTES = 16 * 1024;

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sendJson(
  res: ServerResponse,
  statusCode: number,
  payload: Record<string, unknown>,
): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: VercelRequest): Promise<BookingPayload> {
  if (req.body && typeof req.body === 'object') {
    return req.body as BookingPayload;
  }

  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as BookingPayload;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer);
    totalBytes += buf.length;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) {
    return {};
  }
  return JSON.parse(raw) as BookingPayload;
}

export default async function handler(
  req: VercelRequest,
  res: ServerResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    return;
  }

  let body: BookingPayload;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { ok: false, error: 'Request payload too large.' });
      return;
    }
    sendJson(res, 400, { ok: false, error: 'Invalid JSON request body.' });
    return;
  }

  const rawName = typeof body.name === 'string' ? stripHeaderBreaks(body.name) : '';
  const rawEmail = typeof body.email === 'string' ? stripHeaderBreaks(body.email) : '';
  const rawPhone = typeof body.phone === 'string' ? stripHeaderBreaks(body.phone) : '';
  const rawDate =
    typeof body.preferredDate === 'string' ? stripHeaderBreaks(body.preferredDate) : '';
  const rawResidence =
    typeof body.residenceLabel === 'string'
      ? stripHeaderBreaks(body.residenceLabel)
      : '';
  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

  if (rawName.length < 2 || rawName.length > 100) {
    sendJson(res, 400, {
      ok: false,
      error: 'Please enter a valid full name (2–100 characters).',
    });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!rawEmail || rawEmail.length > 160 || !emailRegex.test(rawEmail)) {
    sendJson(res, 400, { ok: false, error: 'Please enter a valid email address.' });
    return;
  }

  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length < 7 || rawPhone.length > 32) {
    sendJson(res, 400, { ok: false, error: 'Please provide a valid phone number.' });
    return;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    sendJson(res, 400, { ok: false, error: 'Please select a preferred viewing date.' });
    return;
  }

  if (rawResidence.length < 2 || rawResidence.length > 140) {
    sendJson(res, 400, { ok: false, error: 'Please select a residence of interest.' });
    return;
  }

  if (rawMessage.length < 10 || rawMessage.length > 2000) {
    sendJson(res, 400, {
      ok: false,
      error: 'Please enter a message (10–2000 characters).',
    });
    return;
  }

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT) || 465;
  const smtpTo = process.env.SMTP_TO?.trim() || smtpUser;

  if (!smtpUser || !smtpPass || !smtpTo) {
    sendJson(res, 503, {
      ok: false,
      configured: false,
      error:
        'SMTP email delivery is not configured yet. Set SMTP_USER and SMTP_PASS (app password) in Vercel Environment Variables to send live emails.',
    });
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const safeName = escapeHtml(rawName);
    const safeEmail = escapeHtml(rawEmail);
    const safePhone = escapeHtml(rawPhone);
    const safeDate = escapeHtml(rawDate);
    const safeResidence = escapeHtml(rawResidence);
    const safeMessage = escapeHtml(rawMessage).replace(/\n/g, '<br />');

    await transporter.sendMail({
      from: `"Aurelia Residences Concierge" <${smtpUser}>`,
      to: smtpTo,
      replyTo: rawEmail,
      subject: `Private Viewing Request: ${rawResidence} (${rawDate})`,
      text: [
        'New Private Viewing Request — Aurelia Residences',
        `Name: ${rawName}`,
        `Email: ${rawEmail}`,
        `Phone: ${rawPhone}`,
        `Preferred Date: ${rawDate}`,
        `Residence: ${rawResidence}`,
        `Message:\n${rawMessage}`,
      ].join('\n\n'),
      html: `
        <div style="font-family: Georgia, serif; color: #1C1B19; background: #F5F2EB; padding: 28px; border: 1px solid #D8D2C5;">
          <p style="font-family: sans-serif; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #755934; margin: 0 0 8px;">Aurelia Residences · Private Viewing Request</p>
          <h2 style="margin: 0 0 18px; font-weight: normal;">${safeResidence}</h2>
          <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6;">
            <strong>Client:</strong> ${safeName}<br />
            <strong>Email:</strong> ${safeEmail}<br />
            <strong>Phone:</strong> ${safePhone}<br />
            <strong>Preferred Date:</strong> ${safeDate}
          </p>
          <div style="font-family: sans-serif; font-size: 14px; line-height: 1.6; border-top: 1px solid #D8D2C5; padding-top: 14px; margin-top: 14px;">
            <strong>Notes:</strong><br />${safeMessage}
          </div>
        </div>
      `,
    });

    await transporter.sendMail({
      from: `"Aurelia Residences Concierge" <${smtpUser}>`,
      to: rawEmail,
      subject: `Viewing Request Received — ${rawResidence}`,
      text: [
        `Dear ${rawName},`,
        `Thank you for arranging a private viewing with Aurelia Residences regarding ${rawResidence}.`,
        `Requested Date: ${rawDate}`,
        'Our senior architectural advisor will confirm your appointment window shortly.',
        'Warm regards,\nAurelia Residences Private Advisory',
      ].join('\n\n'),
      html: `
        <div style="font-family: Georgia, serif; color: #1C1B19; background: #F5F2EB; padding: 28px; border: 1px solid #D8D2C5;">
          <p style="font-family: sans-serif; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #755934; margin: 0 0 8px;">Aurelia Residences</p>
          <h2 style="margin: 0 0 14px; font-weight: normal;">Thank you, ${safeName}.</h2>
          <p style="font-family: sans-serif; font-size: 14px; line-height: 1.7; color: #5A5750;">
            We have received your private viewing request for <strong style="color:#1C1B19;">${safeResidence}</strong> on <strong style="color:#1C1B19;">${safeDate}</strong>.
          </p>
          <p style="font-family: sans-serif; font-size: 14px; line-height: 1.7; color: #5A5750;">
            Our architectural concierge will follow up with a calendar confirmation and digital dossier ahead of your visit.
          </p>
        </div>
      `,
    });

    sendJson(res, 200, {
      ok: true,
      confirmationSent: true,
      message: 'Viewing request sent and confirmation email dispatched.',
    });
  } catch (error) {
    console.error('Vercel SMTP booking delivery error:', error);
    sendJson(res, 502, {
      ok: false,
      configured: true,
      error:
        'SMTP delivery failed. Verify your SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS app password configuration.',
    });
  }
}
