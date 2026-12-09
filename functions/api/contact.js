// Cloudflare Pages Function: POST /api/contact
// Env vars: RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, TURNSTILE_SECRET_KEY (recommended)

const SERVICES = {
  corporate: 'Corporate and Commercial Law',
  litigation: 'Civil Litigation',
  contracts: 'Contracts and Agreements',
  advisory: 'Legal Advisory and Representation',
  other: 'Other / Not sure',
};
const OFFICES = ['Gaborone', 'Mahalapye'];
const METHODS = ['Telephone', 'WhatsApp', 'Email'];

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);

export async function onRequestPost({ request, env }) {
  // Basic same-origin check
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return json({ success: false, error: 'Request not allowed.' }, 403);
  }
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) {
    return json({ success: false, error: 'Invalid request.' }, 415);
  }
  const raw = await request.text();
  if (raw.length > 10000) return json({ success: false, error: 'Request too large.' }, 413);

  let d;
  try { d = JSON.parse(raw); } catch { return json({ success: false, error: 'Invalid request.' }, 400); }

  // Honeypot: pretend success to bots, send nothing
  if (clean(d.website, 200)) return json({ success: true });

  const name = clean(d.name, 100);
  const email = clean(d.email, 150);
  const phone = clean(d.phone, 30);
  const office = clean(d.office, 20);
  const method = clean(d.contactMethod, 20);
  const serviceKey = clean(d.service, 30);
  const message = clean(d.message, 2000);

  const errors = [];
  if (name.length < 2) errors.push('name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || /[\r\n]/.test(email)) errors.push('email');
  if (!/^[+\d][\d\s()\-]{6,24}$/.test(phone)) errors.push('phone');
  if (!OFFICES.includes(office)) errors.push('office');
  if (!METHODS.includes(method)) errors.push('contact method');
  if (!SERVICES[serviceKey]) errors.push('service');
  if (message.length < 10) errors.push('message');
  if (d.consent !== true) errors.push('consent');
  if (errors.length) return json({ success: false, error: 'Please check these fields: ' + errors.join(', ') + '.' }, 400);

  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL || !env.CONTACT_FROM_EMAIL) {
    console.error('Missing email environment variables');
    return json({ success: false, error: 'The enquiry service is not configured. Please call +267 72 900 599.' }, 500);
  }

  // Cloudflare Turnstile verification
  if (env.TURNSTILE_SECRET_KEY) {
    const token = clean(d.turnstileToken, 2048);
    if (!token) return json({ success: false, error: 'Please complete the spam check and try again.' }, 400);
    const form = new FormData();
    form.append('secret', env.TURNSTILE_SECRET_KEY);
    form.append('response', token);
    const ip = request.headers.get('CF-Connecting-IP');
    if (ip) form.append('remoteip', ip);
    try {
      const v = await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })).json();
      if (!v.success) return json({ success: false, error: 'Spam check failed. Please try again.' }, 400);
    } catch (e) {
      console.error('Turnstile error', e);
      return json({ success: false, error: 'Spam check unavailable. Please try again shortly.' }, 502);
    }
  }

  const service = SERVICES[serviceKey];
  const html = `<div style="font-family:Arial,sans-serif;max-width:600px">
<h2 style="color:#0C1D2E">New consultation enquiry</h2>
<table cellpadding="6" style="border-collapse:collapse;width:100%">
<tr><td><b>Name</b></td><td>${esc(name)}</td></tr>
<tr><td><b>Email</b></td><td>${esc(email)}</td></tr>
<tr><td><b>Telephone</b></td><td>${esc(phone)}</td></tr>
<tr><td><b>Preferred office</b></td><td>${esc(office)}</td></tr>
<tr><td><b>Service</b></td><td>${esc(service)}</td></tr>
<tr><td><b>Preferred contact</b></td><td>${esc(method)}</td></tr>
</table>
<h3>Enquiry</h3><p style="white-space:pre-wrap">${esc(message)}</p>
<p style="color:#777;font-size:12px">Sent from the Solomons Attorneys website. The sender consented to the Privacy Policy.</p></div>`;
  const text = `New consultation enquiry\n\nName: ${name}\nEmail: ${email}\nTelephone: ${phone}\nOffice: ${office}\nService: ${service}\nPreferred contact: ${method}\n\n${message}`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL,
        to: [env.CONTACT_TO_EMAIL],
        reply_to: email,
        subject: `Website enquiry: ${service} (${office}) - ${name}`.replace(/[\r\n]/g, ' '),
        html,
        text,
      }),
    });
    if (!res.ok) {
      console.error('Resend error', res.status, await res.text());
      return json({ success: false, error: 'Your enquiry could not be sent. Please call +267 72 900 599 or use WhatsApp.' }, 502);
    }
    return json({ success: true });
  } catch (e) {
    console.error('Resend fetch failed', e);
    return json({ success: false, error: 'Your enquiry could not be sent. Please call +267 72 900 599 or use WhatsApp.' }, 502);
  }
}

export const onRequest = () => json({ success: false, error: 'Method not allowed.' }, 405);
