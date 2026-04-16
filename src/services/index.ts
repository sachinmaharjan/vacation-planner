import type { AdminCreds } from '../types';

const CLAUDE_API   = 'https://api.anthropic.com/v1/messages';
const SENDGRID_API = 'https://api.sendgrid.com/v3/mail/send';
const twilioUrl    = (sid: string) =>
  `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;

// ─── Supabase ────────────────────────────────────────────────
export async function sbQuery<T = unknown>(
  creds: AdminCreds,
  table: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET',
  body: unknown = null,
  params = ''
): Promise<T> {
  if (!creds.sbUrl || !creds.sbKey) throw new Error('Supabase not configured');
  const res = await fetch(`${creds.sbUrl}/rest/v1/${table}${params}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      apikey: creds.sbKey,
      Authorization: `Bearer ${creds.sbKey}`,
      Prefer: 'return=representation',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }
  const txt = await res.text();
  return txt ? (JSON.parse(txt) as T) : (null as T);
}

// ─── Twilio SMS ──────────────────────────────────────────────
export async function sendSMS(
  creds: AdminCreds,
  to: string,
  body: string
): Promise<void> {
  if (!creds.twSid || !creds.twToken || !creds.twFrom)
    throw new Error('SMS not configured. Admin must set up Twilio.');

  const params = new URLSearchParams({
    To:   to.replace(/\s/g, ''),
    From: creds.twFrom,
    Body: body,
  });

  const res = await fetch(twilioUrl(creds.twSid), {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + btoa(`${creds.twSid}:${creds.twToken}`),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message ?? 'SMS failed');
}

// ─── SendGrid Email ──────────────────────────────────────────
export async function sendEmail(
  creds: AdminCreds,
  to: string,
  subject: string,
  html: string
): Promise<void> {
  if (!creds.sgKey || !creds.sgFrom)
    throw new Error('Email not configured. Admin must set up SendGrid.');

  const res = await fetch(SENDGRID_API, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${creds.sgKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }], subject }],
      from: { email: creds.sgFrom, name: creds.sgName || 'Vacation Planner' },
      content: [{ type: 'text/html', value: html }],
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err.slice(0, 120));
  }
}

// ─── Email HTML template ─────────────────────────────────────
export function emailHtml(title: string, body: string): string {
  return `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;
      background:#f7f5f2;padding:28px;border-radius:16px;border:1px solid #d8cfc7">
      <div style="text-align:center;font-size:1.8rem;margin-bottom:6px">✈️</div>
      <h2 style="color:#3d3830;text-align:center">${title}</h2>
      <div style="background:#fff;border-radius:10px;padding:16px;margin-top:14px;
        color:#7a7068;font-size:.88rem;line-height:1.7;border:1px solid #d8cfc7">
        ${body.replace(/\n/g, '<br>')}
      </div>
      <p style="color:#a09890;font-size:.75rem;text-align:center;margin-top:14px">
        AI Vacation Planner — Have a great trip! 🌍
      </p>
    </div>`;
}

// ─── Verification email ──────────────────────────────────────
export async function sendVerificationEmail(
  creds: AdminCreds,
  email: string,
  name: string,
  code: string
): Promise<boolean> {
  if (!creds.sgKey || !creds.sgFrom) return false;
  try {
    await sendEmail(
      creds,
      email,
      '✈️ Verify your Vacation Planner account',
      `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;
        background:#f7f5f2;padding:32px;border-radius:16px;border:1px solid #d8cfc7">
        <div style="text-align:center;font-size:2rem;margin-bottom:8px">✈️</div>
        <h1 style="color:#3d3830;text-align:center;font-size:1.3rem">Welcome, ${name}!</h1>
        <p style="color:#7a7068;text-align:center;margin:10px 0 24px">Your verification code:</p>
        <div style="background:#fff;border-radius:12px;padding:20px;text-align:center;
          margin-bottom:24px;border:1px solid #d8cfc7">
          <div style="font-size:2.4rem;font-weight:800;letter-spacing:12px;color:#6b8a62">
            ${code}
          </div>
        </div>
        <p style="color:#a09890;font-size:.8rem;text-align:center">Expires in 15 minutes.</p>
      </div>`
    );
    return true;
  } catch {
    return false;
  }
}

// ─── Claude AI ───────────────────────────────────────────────
export async function callClaude(prompt: string): Promise<string> {
  const res = await fetch(CLAUDE_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1200,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? 'AI request failed');
  return (data.content as Array<{ text?: string }>)
    .map((b) => b.text ?? '')
    .join('');
}

// ─── Helpers ─────────────────────────────────────────────────
export function calcAlerts(
  base: string,
  days: number[]
): Array<{ daysBefore: number; date: string; sent: boolean }> {
  if (!base) return [];
  return days.map((d) => {
    const dt = new Date(base);
    dt.setDate(dt.getDate() - d);
    return { daysBefore: d, date: dt.toISOString().split('T')[0], sent: false };
  });
}

export function fmtDate(d: string): string {
  if (!d) return '';
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

export function hashPass(pass: string, email: string): string {
  return btoa(pass + email);
}