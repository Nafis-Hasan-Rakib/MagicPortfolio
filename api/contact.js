export default async function handler(req, res) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ success: false, message: 'Method not allowed' });
    }

    const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
    if (!accessKey) {
        return res.status(500).json({
            success: false,
            message: 'Server email configuration is missing (WEB3FORMS_ACCESS_KEY).'
        });
    }

    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { name, email, message, subject, botcheck } = body;
        const hCaptchaResponse = body['h-captcha-response'];

        if (botcheck) {
            return res.status(400).json({ success: false, message: 'Spam check failed.' });
        }

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: 'Please provide your name, email, and message.'
            });
        }

        const payload = {
            access_key: accessKey,
            name: String(name).trim(),
            email: String(email).trim(),
            message: String(message).trim(),
            subject: subject ? String(subject).trim() : `New Portfolio Message from ${String(name).trim()}`
        };

        if (hCaptchaResponse) {
            payload['h-captcha-response'] = String(hCaptchaResponse);
        }

        const upstream = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(12000)
        });

        const result = await upstream.json();
        return res.status(upstream.status).json(result);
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
