import { useEffect, useState } from 'react';
import { api } from './api.js';

//const STYLISTS = ['First available', 'Amara', 'Jordan', 'Keisha']; add when names of stylists are provided
const t12 = (h) => `${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}`;
const longDate = (d) => new Date(d + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const todayStr = () => new Date().toLocaleDateString('en-CA');
const input = 'w-full rounded-lg border border-plum/20 bg-white px-3 py-2.5 focus:outline-2 focus:outline-rose';
const label = 'mb-1 mt-4 block text-sm font-medium text-plum';
const blank = { name: '', phone: '', email: '', notes: '' };

export default function Booking({ service, setService }) {
  const [stylist, setStylist] = useState(''); 
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState(null);
  const [hour, setHour] = useState(null);
  const [f, setF] = useState(blank);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const [tick, setTick] = useState(0); // bump to refetch times

  useEffect(() => {
    if (!date) return;
    let stale = false;
    api.slots(date)
      .then((d) => { if (!stale) setSlots(d.slots); })
      .catch((e) => { if (!stale) setErr(e.message); });
    return () => { stale = true; };
  }, [date, tick]);

  const changeDate = (v) => { setDate(v); setHour(null); setErr(''); setSlots(null); };

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setErr('');
     if (service.trim().length < 2) return setErr('Tell us which service you want.');
    if (hour == null) return setErr('Choose a time.');
    setBusy(true);
    try { setDone(await api.book({ ...f, service: service.trim(), preferredStylist: stylist.trim(), date, hour })); }
    catch (x) { setErr(x.message); setHour(null); setTick((t) => t + 1); }
    finally { setBusy(false); }
  }

  if (done) return (
    <div className="mt-8 max-w-xl rounded-2xl bg-white p-8 ring-1 ring-plum/10" role="status">
      <h3 className="font-display text-3xl font-bold text-plum">You’re booked, {done.name.split(' ')[0]}.</h3>
      <p className="mt-3">{done.serviceName} with {done.preferredStylist && 'with ${done.preferredStylist}'}<br />{longDate(done.date)} at {t12(done.hour)}</p>
      <p className="mt-3 text-sm text-ink/70">Confirmation code <b>{done.code}</b>. Keep it to look up or cancel your booking.</p>
      <button onClick={() => { setDone(null); setF(blank); changeDate(''); }}
        className="mt-6 rounded-full border-2 border-plum px-5 py-2 font-medium text-plum hover:bg-plum hover:text-white">Book another</button>
    </div>
  );

  return (
    <form onSubmit={submit} className="mt-8 grid gap-x-8 rounded-2xl bg-white p-6 ring-1 ring-plum/10 sm:grid-cols-2 sm:p-8">
      <div>
        <label className={label + ' !mt-0'} htmlFor="svc">Service</label>
        <input id="svc" className={input} value={service} onChange={(e) => setService(e.target.value)} maxLength={100} placeholder="e.g. Knotless braids" required />
        <label className={label} htmlFor="sty">Preferred Stylist<span className="font-normal text-ink/50">(optional)</span></label>
        <input id="sty" className={input} value={stylist} onChange={(e) => setStylist(e.target.value)} maxLength={60} placeholder="Type a name, or leave blank" />

        <label className={label} htmlFor="dt">Date</label>
        <input id="dt" type="date" className={input} min={todayStr()} value={date} onChange={(e) => changeDate(e.target.value)} required />
        <p className={label}>Time</p>
        {!slots && <p className="text-sm text-ink/60">Pick a date to see open times.</p>}
        {slots?.length === 0 && <p className="text-sm text-ink/60">We’re closed that day. Try another date.</p>}
        <div className="flex flex-wrap gap-2">
          {slots?.map((s) => (
            <button type="button" key={s.hour} disabled={!s.available} onClick={() => setHour(s.hour)}
              className={`rounded-full border px-4 py-1.5 text-sm ${hour === s.hour ? 'border-plum bg-plum text-white' : 'border-plum/25 hover:border-rose'} disabled:cursor-not-allowed disabled:opacity-35 disabled:line-through`}>
              {t12(s.hour)}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className={label + ' sm:!mt-0'} htmlFor="nm">Full name</label>
        <input id="nm" className={input} value={f.name} onChange={set('name')} autoComplete="name" required />
        <label className={label} htmlFor="ph">Phone</label>
        <input id="ph" type="tel" className={input} value={f.phone} onChange={set('phone')} autoComplete="tel" />
        <label className={label} htmlFor="em">Email</label>
        <input id="em" type="email" className={input} value={f.email} onChange={set('email')} autoComplete="email" />
        <label className={label} htmlFor="nt">Notes (optional)</label>
        <textarea id="nt" rows="2" className={input} value={f.notes} onChange={set('notes')} placeholder="Length, size, hair included or not" />
      </div>
      <div className="sm:col-span-2">
        <p role="alert" className="mt-4 min-h-6 text-sm text-rose">{err}</p>
        <button disabled={busy} className="w-full rounded-full bg-plum py-3 font-medium text-white hover:bg-rose disabled:opacity-50 sm:w-auto sm:px-10">
          {busy ? 'Booking…' : 'Confirm booking'}
        </button>
      </div>
    </form>
  );
}