import crypto from 'node:crypto';

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const PASS_TTL_MS = 28 * 24 * 60 * 60 * 1000; // 4 weeks
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const FREE_PER_WEEK = 3;
const HARD_CAP_PER_WEEK = 5;
const COOKIE_NAME = 'np_cpass';

const ipHits = new Map();

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function isRateLimited(ip) {
    const now = Date.now();
    const record = ipHits.get(ip);
    if (!record || now > record.resetAt) {
        ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
        return false;
    }
    record.count += 1;
    return record.count > RATE_LIMIT_MAX;
}

function getSigningSecret() {
    return process.env.COOKIE_SECRET || process.env.RESEND_API_KEY || 'fallback-dev-secret';
}

function signPass(payload) {
    const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const sig = crypto.createHmac('sha256', getSigningSecret()).update(data).digest('base64url');
    return `${data}.${sig}`;
}

function verifyPass(token) {
    if (!token || typeof token !== 'string' || !token.includes('.')) return null;
    const [data, sig] = token.split('.');
    if (!data || !sig) return null;
    const expected = crypto.createHmac('sha256', getSigningSecret()).update(data).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    try {
        const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
        if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) return null;
        return parsed;
    } catch {
        return null;
    }
}

function parseCookies(cookieHeader) {
    const out = {};
    if (!cookieHeader) return out;
    cookieHeader.split(';').forEach(part => {
        const idx = part.indexOf('=');
        if (idx > -1) {
            const k = part.slice(0, idx).trim();
            const v = part.slice(idx + 1).trim();
            out[k] = decodeURIComponent(v);
        }
    });
    return out;
}

function normalizeWeekState(pass, now) {
    if (!pass) return null;
    const weekElapsed = now - (pass.weekStart || 0) >= WEEK_MS;
    return {
        exp: pass.exp,
        weekStart: weekElapsed ? now : pass.weekStart,
        count: weekElapsed ? 0 : (Number(pass.count) || 0)
    };
}

function setPassCookie(res, req, payload) {
    const token = signPass(payload);
    const maxAgeSec = Math.max(60, Math.floor((payload.exp - Date.now()) / 1000));
    const isHttps = req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
    const parts = [
        `${COOKIE_NAME}=${encodeURIComponent(token)}`,
        'Path=/',
        'HttpOnly',
        'SameSite=Lax',
        `Max-Age=${maxAgeSec}`
    ];
    if (isHttps) parts.push('Secure');
    res.setHeader('Set-Cookie', parts.join('; '));
}

async function verifyHCaptchaToken(token, ip) {
    const secret = process.env.HCAPTCHA_SECRET;
    if (!secret) return Boolean(token);
    const params = new URLSearchParams({ secret, response: token });
    if (ip && ip !== 'unknown') params.set('remoteip', ip);
    const r = await fetch('https://api.hcaptcha.com/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
        signal: AbortSignal.timeout(8000)
    });
    const data = await r.json();
    return Boolean(data && data.success);
}

function buildEmailHtml({ name, email, message, timestamp }) {
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');

    return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#050811;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f8fafc;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#050811;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#0a0f1d;border:1px solid rgba(56,189,248,0.28);border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:24px 28px;background:linear-gradient(135deg,#0b1326 0%,#0f1c38 100%);border-bottom:1px solid rgba(255,255,255,0.08);">
              <div style="font-family:monospace;font-size:18px;font-weight:800;letter-spacing:-0.3px;">
                <span style="color:#d6ff3d;">&gt;_</span>
                <span style="color:#f8fafc;">Nafis</span><span style="color:#38bdf8;">PhantomX</span>
              </div>
              <div style="margin-top:6px;font-size:13px;color:#94a3b8;">
                Portfolio Contact &bull; <span style="color:#38bdf8;">pentester.nafishasan@gmail.com</span>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px 8px;">
              <span style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:rgba(214,255,61,0.12);border:1px solid rgba(214,255,61,0.35);color:#d6ff3d;font-size:12px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;">
                New Direct Message
              </span>
            </td>
          </tr>
          <tr>
            <td style="padding:12px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#070c18;border:1px solid rgba(255,255,255,0.08);border-radius:12px;">
                <tr>
                  <td style="padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.06);">
                    <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#64748b;">From</div>
                    <div style="margin-top:4px;font-size:15px;font-weight:600;color:#f8fafc;">${safeName}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 18px;">
                    <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#64748b;">Reply-To Email</div>
                    <div style="margin-top:4px;font-size:15px;">
                      <a href="mailto:${safeEmail}" style="color:#38bdf8;text-decoration:none;font-weight:600;">${safeEmail}</a>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 28px 24px;">
              <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#64748b;margin-bottom:8px;">Message</div>
              <div style="padding:18px;background-color:#070c18;border-left:3px solid #38bdf8;border-radius:8px;font-size:15px;line-height:1.65;color:#e2e8f0;">
                ${safeMessage}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;background-color:#060a14;border-top:1px solid rgba(255,255,255,0.06);font-size:12px;color:#64748b;">
              Sent from your portfolio contact form &bull; ${escapeHtml(timestamp)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export default async function handler(req, res) {
    const now = Date.now();
    const cookies = parseCookies(req.headers.cookie);
    const activePass = normalizeWeekState(verifyPass(cookies[COOKIE_NAME]), now);

    if (req.method === 'GET') {
        const requireCaptcha = !activePass || activePass.count >= FREE_PER_WEEK;
        return res.status(200).json({
            verified: Boolean(activePass),
            requireCaptcha,
            count: activePass ? activePass.count : 0,
            freePerWeek: FREE_PER_WEEK,
            hardCapPerWeek: HARD_CAP_PER_WEEK
        });
    }

    if (req.method !== 'POST') {
        res.setHeader('Allow', 'GET, POST');
        return res.status(405).json({ success: false, message: 'Method not allowed' });
    }

    const clientIp = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    if (isRateLimited(clientIp)) {
        return res.status(429).json({
            success: false,
            message: 'Too many messages sent. Please wait a few minutes and try again.'
        });
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || 'hafizsakib13@gmail.com';
    if (!resendApiKey) {
        return res.status(500).json({
            success: false,
            message: 'Server email configuration is missing (RESEND_API_KEY).'
        });
    }

    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { name, email, message, subject, botcheck } = body;
        const hCaptchaResponse = body['h-captcha-response'];

        if (botcheck) {
            return res.status(400).json({ success: false, message: 'Spam check failed.' });
        }

        const cleanName = String(name || '').trim();
        const cleanEmail = String(email || '').trim();
        const cleanMessage = String(message || '').trim();

        if (!cleanName || !cleanEmail || !cleanMessage) {
            return res.status(400).json({
                success: false,
                message: 'Please provide your name, email, and message.'
            });
        }

        if (cleanName.length > 120 || cleanEmail.length > 180 || cleanMessage.length > 5000) {
            return res.status(400).json({
                success: false,
                message: 'Input exceeds maximum allowed length.'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address.'
            });
        }

        if (activePass && activePass.count >= HARD_CAP_PER_WEEK) {
            return res.status(429).json({
                success: false,
                requireCaptcha: false,
                message: 'Weekly message limit (5/week) reached. Please try again next week.'
            });
        }

        const needsCaptcha = !activePass || activePass.count >= FREE_PER_WEEK;
        if (needsCaptcha) {
            if (!hCaptchaResponse) {
                return res.status(403).json({
                    success: false,
                    requireCaptcha: true,
                    message: activePass
                        ? 'Free weekly limit (3/week) reached. Please complete hCaptcha to send another message.'
                        : 'Please complete the hCaptcha verification.'
                });
            }
            const ok = await verifyHCaptchaToken(String(hCaptchaResponse), clientIp);
            if (!ok) {
                return res.status(403).json({
                    success: false,
                    requireCaptcha: true,
                    message: 'hCaptcha verification failed. Please try again.'
                });
            }
        }

        const cleanSubject = subject ? String(subject).trim().slice(0, 200) : `New Portfolio Message from ${cleanName}`;
        const timestamp = new Date().toUTCString();

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 12000);

        let upstream;
        try {
            upstream = await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${resendApiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    from: 'pentester.nafishasan@gmail.com <onboarding@resend.dev>',
                    to: [toEmail],
                    reply_to: cleanEmail,
                    subject: cleanSubject,
                    html: buildEmailHtml({ name: cleanName, email: cleanEmail, message: cleanMessage, timestamp }),
                    text: `From: ${cleanName} (${cleanEmail})\nTo: ${toEmail}\n\n${cleanMessage}`
                }),
                signal: controller.signal
            });
        } finally {
            clearTimeout(timeoutId);
        }

        const rawText = await upstream.text();
        let result;
        try {
            result = JSON.parse(rawText);
        } catch {
            return res.status(502).json({
                success: false,
                message: `Mail service returned HTTP ${upstream.status}.`
            });
        }

        if (!upstream.ok) {
            return res.status(upstream.status).json({
                success: false,
                message: result.message || `Mail service error (${upstream.status}).`
            });
        }

        const nextPass = activePass
            ? { exp: activePass.exp, weekStart: activePass.weekStart, count: activePass.count + 1 }
            : { exp: now + PASS_TTL_MS, weekStart: now, count: 1 };
        setPassCookie(res, req, nextPass);

        return res.status(200).json({
            success: true,
            id: result.id,
            remainingFreeThisWeek: Math.max(0, FREE_PER_WEEK - nextPass.count)
        });
    } catch (error) {
        const isTimeout = error && (error.name === 'TimeoutError' || error.name === 'AbortError');
        return res.status(isTimeout ? 504 : 502).json({
            success: false,
            message: isTimeout
                ? 'Upstream mail service timed out. Please try again.'
                : 'Failed to reach mail service.'
        });
    }
}
