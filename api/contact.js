const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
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
          <!-- Header -->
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

          <!-- Badge -->
          <tr>
            <td style="padding:24px 28px 8px;">
              <span style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:rgba(214,255,61,0.12);border:1px solid rgba(214,255,61,0.35);color:#d6ff3d;font-size:12px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;">
                New Direct Message
              </span>
            </td>
          </tr>

          <!-- Sender Info -->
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

          <!-- Message Body -->
          <tr>
            <td style="padding:8px 28px 24px;">
              <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#64748b;margin-bottom:8px;">Message</div>
              <div style="padding:18px;background-color:#070c18;border-left:3px solid #38bdf8;border-radius:8px;font-size:15px;line-height:1.65;color:#e2e8f0;">
                ${safeMessage}
              </div>
            </td>
          </tr>

          <!-- Footer -->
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
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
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

        return res.status(200).json({ success: true, id: result.id });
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
