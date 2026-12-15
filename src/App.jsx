
import { useEffect, useState } from 'react';
import { api } from './api.js';
import Booking from './Booking.jsx';
import Chat from './Chat.jsx';
import Gallery from './Gallery.jsx';
import BTS from './assets/entry.jpeg';

const SALON_IMG = BTS;

function SalonPhoto() {
  return SALON_IMG ? (
    <img src={SALON_IMG} alt="Inside Bulie's Textured Saloon" className="aspect-[4/5] w-full rounded-3xl object-cover" />
  ) : (
    <div role="img" aria-label="Inside Bulie's Textured Saloon"
      className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-plum via-rose to-petal p-6 text-center text-white">
      
    
    </div>
  );
}

export default function App() {
  const [services, setServices] = useState([]);
  const [service, setService] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.services().then(setServices).catch((e) => setError(e.message));
  }, []);

  const pick = (s) => { const m = service.find((x) => x.slug === s); if (m) setService(m.name); document.getElementById('book')?.scrollIntoView(); };

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-plum/10 bg-blush/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-5">
          <a href="#top" ><img src='/BTS.jpeg' alt="Bullies Textured Saloon logo"/></a>
          <nav className="flex items-center gap-7 text-base">
            <a className="hidden hover:text-rose sm:inline" href="#top">Home</a>
            <a className="hidden hover:text-rose sm:inline" href="#services">Services</a>
            <a className="hidden hover:text-rose sm:inline" href="#gallery">Gallery</a>
            <a className="hidden hover:text-rose sm:inline" href="#visit">Visit</a>
            <a href="#book" className="rounded-full bg-plum px-6 py-2.5 font-medium text-white hover:bg-rose">Book now</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-5xl items-center gap-8 px-5 pb-16 pt-14 md:grid-cols-2 md:gap-10 lg:pt-20">
          <div>
          <h1 className="font-display text-5xl font-bold leading-[1.05] text-plum lg:text-7xl">Braids that crown you.</h1>
          <p className="mt-6 max-w-xl text-lg text-ink/75">Precision braiding, protective styles and personal care, miracle locks highly professional, New York, Sydney, experience to Cape Town . Choose service, a day ad a time. We'll confirm by text or email.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#book" className="rounded-full bg-plum px-7 py-3 font-medium text-white hover:bg-rose">Book an appointment</a>
            <a href="#services" className="rounded-full border-2 border-plum px-7 py-3 font-medium text-plum hover:bg-plum hover:text-white">See services</a>
          </div>
          </div>
          <SalonPhoto />
        </section>
        <div className="braid h-6" aria-hidden />

        <section id="services" className="mx-auto max-w-5xl px-5 py-20">
          <h2 className="font-display text-4xl font-bold text-plum">Services</h2>
          <p className="mt-2 text-ink/70">Final pricing depends on size, length and hair type. Free consultation </p>
          {error && <p role="alert" className="mt-4 text-rose">{error} Is the API running?</p>}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <article key={s.slug} className="flex flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-plum/10">
                <h3 className="font-display text-2xl font-bold text-plum">{s.name}</h3>
                <p className="mt-2 flex-1 text-sm text-ink/70">{s.description}</p>
                <p className="mt-4 text-sm font-medium">{s.duration}</p>
                <button onClick={() => pick(s.slug)} className="mt-4 self-start rounded-full border border-rose px-4 py-1.5 text-sm font-medium text-rose hover:bg-rose hover:text-white">Book this</button>
              </article>
            ))}
          </div>
        </section>

        <Gallery />

        <section id="book" className="bg-petal/60 py-20">
          <div className="mx-auto max-w-5xl px-5">
            <h2 className="font-display text-4xl font-bold text-plum">Book an appointment</h2>
            <p className="mt-2 text-ink/70">Choose a service, a day and a time. We’ll confirm by text or email.</p>
            <Booking service={service} setService={setService} />
          </div>
        </section>

        <section id="visit" className="mx-auto grid max-w-5xl gap-10 px-5 py-20 sm:grid-cols-3">
          <div><h3 className="font-display text-2xl font-bold text-plum">Hours</h3><p className="mt-2 text-ink/75">Mon–Fri 10am–5:30pm <br/>Saturday 10am-4pm <br />Sunday by appointment</p></div>
          <div><h3 className="font-display text-2xl font-bold text-plum">Find us</h3><p className="mt-2 text-ink/75">Shop 328A Railway Parade<br />Carlton NSW</p></div>
          <div><h3 className="font-display text-2xl font-bold text-plum">Contact</h3><p className="mt-2 text-ink/75">0420268600<br />bulie'sTsalon@gmail.com.au</p></div>
        </section>
      </main>
      <footer className="border-t border-plum/10 py-8 text-center text-sm text-ink/60">© 2026 Bullies Textured Saloon</footer>
      <Chat onBook={pick} />
    </>
  );
}