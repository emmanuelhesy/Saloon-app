import { useEffect, useRef, useState } from 'react';
import { api } from './api.js';

const QUICK = ['Services and prices', 'Book an appointment', 'Hours', 'Deposit and policies'];

export default function Chat({ onBook }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ from: 'bot', text: 'Welcome to Bulie\'s Textured Saloon. How can I help today?' }]);
  const [text, setText] = useState('');
  const end = useRef();
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs, open]);

  async function send(m) {
    m = m.trim(); if (!m) return;
    setMsgs((x) => [...x, { from: 'me', text: m }]); setText('');
    try {
      const { reply, action } = await api.chat(m);
      setMsgs((x) => [...x, { from: 'bot', text: reply }]);
      if (action?.type === 'book') { onBook(action.service); if (innerWidth < 700) setOpen(false); }
    } catch (e) { setMsgs((x) => [...x, { from: 'bot', text: e.message }]); }
  }

  return (
    <>
      {open && (
        <div role="dialog" aria-label="Chat assistant" className="fixed bottom-24 right-4 z-50 flex h-[28rem] max-h-[70vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-plum/15">
          <div className="flex items-center justify-between bg-plum px-4 py-3 text-white">
            <b className="font-display text-lg">Bulie's Textured Saloon assistant</b>
            <button onClick={() => setOpen(false)} aria-label="Close chat">✕</button>
          </div>
          <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3" aria-live="polite">
            {msgs.map((m, i) => (
              <p key={i} className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${m.from === 'me' ? 'self-end bg-plum text-white' : 'self-start bg-petal/70'}`}>{m.text}</p>
            ))}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-2">
                {QUICK.map((q) => <button key={q} onClick={() => send(q)} className="rounded-full border border-rose px-3 py-1 text-xs text-rose hover:bg-rose hover:text-white">{q}</button>)}
              </div>
            )}
            <span ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 border-t border-plum/10 p-2">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about services, hours…" className="min-w-0 flex-1 rounded-full border border-plum/20 px-4 py-2 text-sm focus:outline-2 focus:outline-rose" />
            <button className="rounded-full bg-plum px-4 text-sm font-medium text-white hover:bg-rose">Send</button>
          </form>
        </div>
      )}
      <button onClick={() => setOpen(!open)} aria-label={open ? 'Close chat' : 'Open chat'} className="fixed bottom-5 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-rose text-2xl text-white shadow-xl hover:bg-plum">💬</button>
    </>
  );
}