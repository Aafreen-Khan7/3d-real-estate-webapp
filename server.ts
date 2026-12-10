import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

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

interface BookingPayload {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  preferredDate?: unknown;
  residenceLabel?: unknown;
  message?: unknown;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    const smtpConfigured = Boolean(
      process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim(),
    );
    res.json({ ok: true, smtpConfigured });
  });

  app.post('/api/book-viewing', async (req, res) => {
    const body = (req.body || {}) as BookingPayload;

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
      res.status(400).json({ ok: false, error: 'Please enter a valid full name (2–100 characters).' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!rawEmail || rawEmail.length > 160 || !emailRegex.test(rawEmail)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
      return;
    }

    const digits = rawPhone.replace(/\D/g, '');
    if (digits.length < 7 || rawPhone.length > 32) {
      res.status(400).json({ ok: false, error: 'Please provide a valid phone number.' });
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
      res.status(400).json({ ok: false, error: 'Please select a preferred viewing date.' });
      return;
    }

    if (rawResidence.length < 2 || rawResidence.length > 140) {
      res.status(400).json({ ok: false, error: 'Please select a residence of interest.' });
      return;
    }

    if (rawMessage.length < 10 || rawMessage.length > 2000) {
      res.status(400).json({ ok: false, error: 'Please enter a message (10–2000 characters).' });
      return;
    }

    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT) || 465;
    const smtpTo = process.env.SMTP_TO?.trim() || smtpUser;

    if (!smtpUser || !smtpPass || !smtpTo) {
      res.status(503).json({
        ok: false,
        configured: false,
        error:
          'SMTP email delivery is not configured yet. Set SMTP_USER and SMTP_PASS (app password) in environment Secrets to send live emails.',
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

      // 1. Send notification to the developer / leasing desk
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

      // 2. Send automatic confirmation email to the visitor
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

      res.json({
        ok: true,
        confirmationSent: true,
        message: 'Viewing request sent and confirmation email dispatched.',
      });
    } catch (error) {
      const errMessage =
        error instanceof Error ? error.message : 'Unable to send email over SMTP.';
      res.status(502).json({
        ok: false,
        configured: true,
        error: `SMTP delivery failed: ${errMessage}`,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aurelia server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
