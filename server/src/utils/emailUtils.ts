import AppError from './AppError';
import { IS_PRODUCTION } from '../config/env.config';

const EMAIL_API_URL = 'https://api.resend.com/emails';
const EMAIL_TIMEOUT_MS = 10 * 1000;

type Email = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

const createSendError = () =>
  new AppError(
    'We could not send the code right now. Please try again in a few minutes',
    503,
  );

const sendEmail = async ({ to, ...content }: Email) => {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    console.error('RESEND_API_KEY and EMAIL_FROM must both be set');
    throw createSendError();
  }

  const response = await fetch(EMAIL_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to: [to], ...content }),
    signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
  }).catch((err: Error) => {
    console.error('Could not reach the email service', err);
    throw createSendError();
  });

  if (!response.ok) {
    console.error('Email was refused', response.status, await response.text());
    throw createSendError();
  }
};

export const sendLoginCodeEmail = async (
  email: string,
  code: string,
  expiryMinutes: number,
) => {
  if (!IS_PRODUCTION && !process.env.RESEND_API_KEY) {
    console.log(`\nLogin code for ${email}: ${code}\n`);
    return;
  }

  const note = `It works for ${expiryMinutes} minutes. If you did not ask for it, you can ignore this email. Never share this code with anyone.`;

  await sendEmail({
    to: email,
    subject: `${code} is your Gokhale Bandhu login code`,
    text: `Your Gokhale Bandhu login code is ${code}\n\n${note}`,
    html: `<div style="max-width:440px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;color:#3a2732">
<p style="margin:0;font-size:18px;font-weight:bold;color:#c21e81">Gokhale Bandhu</p>
<p style="margin:24px 0 8px;font-size:16px">Your login code is</p>
<p style="margin:0;font-size:34px;font-weight:bold;letter-spacing:6px">${code}</p>
<p style="margin:24px 0 0;font-size:14px;line-height:1.5">${note}</p>
</div>`,
  });
};
