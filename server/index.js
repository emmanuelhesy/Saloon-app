import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Service, Appointment } from './models.js';

const STYLISTS = ['Amara', 'Jordan', 'Keisha'];
const SEED = [
  { slug: 'knotless', name: 'Knotless Braids', duration: '4–6 hrs', description: 'Lightweight, scalp-friendly braids with a natural root.' },
  { slug: 'boho', name: 'Boho Braids', price: 260, duration: '5–7 hrs', description: 'Soft curls woven through braids with premium human hair.' },
  { slug: 'cornrows', name: 'Cornrows & Stitch Braids', price: 90, duration: '1–3 hrs', description: 'Clean, sculpted patterns from simple to statement.' },
  { slug: 'twists', name: 'Twists', price: 150, duration: '3–5 hrs', description: 'Passion, Senegalese or marley twists in your size and length.' },
  { slug: 'locs', name: 'Loc Maintenance', price: 80, duration: '1–2 hrs', description: 'Retwist, palm roll or style for neat, healthy locs.' },
  { slug: 'wash', name: 'Wash, Treat & Style', price: 70, duration: '1–2 hrs', description: 'Deep cleanse, conditioning treatment and a finished style.' },
  { slug: 'extensions', name: 'Hair Extensions', duration: '2–4 hrs', description: 'Clip-ins, tape-ins, sew-ins and braid-in extensions for added length and volume.' },
 ]

// Mon closed · Tue–Sat 9am–7pm · Sun 11am–5pm. Last start leaves 2 hours before closing.
const startsFor = (ds) => {
  const w = new Date(ds + 'T12:00:00Z').getUTCDay();
  if (w === 1) return [];
  const [a, b] = w === 0 ? [11, 17] : [9, 19];
  return Array.from({ length: b - 2 - a }, (_, i) => a + i);
};
const validDate = (ds) => /^\d{4}-\d{2}-\d{2}$/.test(ds || '') && !isNaN(new Date(ds)) && ds >= new Date().toISOString().slice(0, 10);
const digits = (s = '') => s.replace(/\D/g, '');
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: 'Server error' }); });

const app = express();
app.use(cors(), express.json({ limit: '10kb' }));

app.get('/api/services', wrap(async (_req, res) => res.json(await Service.find().sort('price'))));

app.get('/api/availability', wrap(async (req, res) => {
  const { date,} = req.query;
  if (!validDate(date)) return res.status(400).json({ error: 'Choose a valid future date.' });
  const booked = await Appointment.find({ date, status: 'confirmed' });
  const slots = startsFor(date).map((hour) => {
    const free = STYLISTS.filter((s) => !booked.some((b) => b.hour === hour && b.stylist === s));

    return { hour, available: free.length >0 };
  });
  res.json({ date, slots });
}));

app.post('/api/appointments', wrap(async (req, res) => {
  const { service, preferredStylist, date, hour, name, phone, email, notes } = req.body;
  const serviceName = String(service || '').trim().slice(0, 100);

 if (serviceName.length < 2) return res.status(400).json({ error: 'Tell us which service you want.' });
  if (!validDate(date) || !startsFor(date).includes(Number(hour))) return res.status(400).json({ error: 'That time is not bookable.' });
  if (!name || name.trim().length < 2) return res.status(400).json({ error: 'Enter your name.' });
  if (digits(phone).length < 7 && !/.+@.+\..+/.test(email || '')) return res.status(400).json({ error: 'Enter a phone number or a valid email.' });

  const taken = (await Appointment.find({ date, hour, status: 'confirmed' })).map((b) => b.stylist);
  const pick = STYLISTS.find((s) => !taken.includes(s));
  if (!pick) return res.status(409).json({ error: 'That time was just taken. Pick another.' });

  try {
//appt = appointment
    const appt = await Appointment.create({
      code: 'CC-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
      serviceName,  stylist: pick, preferredStylist:(preferredStylist || ''). trim().slice(0, 60), date, hour: Number(hour),
      name: name.trim().slice(0, 80), phone, email, notes: (notes || '').slice(0, 500),
    });
    res.status(201).json(appt);
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ error: 'That time was just taken. Pick another.' });
    throw e;
  }
}));

app.get('/api/appointments/:code', wrap(async (req, res) => {
  const a = await Appointment.findOne({ code: req.params.code.toUpperCase() }).select('-phone -email');
  a ? res.json(a) : res.status(404).json({ error: 'Booking not found.' });
}));

app.patch('/api/appointments/:code/cancel', wrap(async (req, res) => {
  const a = await Appointment.findOne({ code: req.params.code.toUpperCase(), status: 'confirmed' });
  const c = (req.body.contact || '').trim().toLowerCase();
  const match = a && c && (c === (a.email || '').toLowerCase() || (digits(c).length > 6 && digits(c) === digits(a.phone)));
  if (!match) return res.status(404).json({ error: 'No matching booking. Check the code and contact.' });
  a.status = 'cancelled'; await a.save();
  res.json({ ok: true });
}));

app.get('/api/admin/appointments', wrap(async (req, res) => {
  if (req.get('x-admin-key') !== process.env.ADMIN_KEY) return res.status(401).json({ error: 'Unauthorized' });
  const q = req.query.date ? { date: req.query.date } : {};
  res.json(await Appointment.find(q).sort('date hour'));
}));

//svcs = services
app.post('/api/chat', wrap(async (req, res) => {
  const t = String(req.body.message || '').toLowerCase().slice(0, 300);
  const svcs = await Service.find().sort('price');
const s = svcs.find((x) => t.includes(x.name.toLowerCase().split(/[ ,]+/).find((w) => w !== 'hair')));
  let reply, action = null;
  if (/book|appoint|schedule|reserve|slot/.test(t)) { action = { type: 'book', service: s?.slug }; reply = `Let’s get you booked${s ? ' for ' + s.name : ''}. I’ve opened the booking form.`; }
  else if (s) reply = `${s.name}: about ${s.duration}. ${s.description} Free consultation`;
  else if (/price|cost|service|menu|how much/.test(t)) reply = 'Our services:\n' + svcs.map((x) => `• ${x.name}: (${x.duration})`).join('\n') + '\n\nPricing depends on size, length and hair type. Call us for a quote.';
  else if (/hour|open|close/.test(t)) reply = 'Mon–Fri 10am–5:30pm, Sat 10am–4pm, Sun by appointment.';
  else if (/where|location|address|park/.test(t)) reply = 'Shop 328A Railway Parade, Carlton 222.'; //
  else if (/deposit|polic|cancel|late|resched/.test(t)) reply = 'A $50 deposit may hold your spot. Please give 24 hours’ notice to cancel or reschedule.';
  else if (/hi|hello|hey/.test(t)) reply = 'Hi! Ask me about services, prices, hours or booking.';
  else reply = 'I can help with services, prices, hours, location, policies or booking. You can also call (555) 010-0199.';
  res.json({ reply, action });
}));

await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/salon');
await Appointment.syncIndexes();
for (const s of SEED) await Service.updateOne({ slug: s.slug }, { $setOnInsert: s }, { upsert: true });
app.listen(process.env.PORT || 5000, () => console.log('API on :' + (process.env.PORT || 5000)));