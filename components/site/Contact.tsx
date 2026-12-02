"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { PROFILE } from "@/lib/portfolio";
import Reveal from "./Reveal";

const MAX = 1000;

// Keys 4–6 drop a ready-made opener into the message.
const QUICK = [
  { key: 4, label: "hiring!", text: "Hi Xavier! We're hiring and I'd love to chat about a role." },
  { key: 5, label: "collab?", text: "Hey Xavier, want to collaborate on a project?" },
  { key: 6, label: "hi!", text: "Hi Xavier, just stopping by to say hello!" },
];

export default function Contact() {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const nameRef = useRef<HTMLInputElement | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);
  const coverRef = useRef<HTMLButtonElement | null>(null);
  const timers = useRef<number[]>([]);
  const sendingRef = useRef(false); // blocks a second send during the "sending" pause, before the re-render lands
  const countId = useId();

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  function flipOpen() {
    setOpen(true);
    later(() => nameRef.current?.focus(), 650);
  }

  function flipShut() {
    setOpen(false);
    later(() => coverRef.current?.focus(), 650);
  }

  function send(e: FormEvent) {
    e.preventDefault();
    if (sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    later(() => {
      sendingRef.current = false;
      setSending(false);
      const subject = `Hello from your portfolio${name ? ` (${name})` : ""}`;
      const body = `${message}\n\n${name ? `— ${name}` : ""}`;
      window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }, 900);
  }

  return (
    <section id="contact" className="panel-wrap">
      <div className="panel glass">
      <div className="wrap contact-grid">
        <Reveal className="contact-copy">
          <span className="eyebrow s-6"><i aria-hidden="true" />07 · contact</span>
          <h2 className="h2">you&apos;ve got a message.</h2>
          <p className="lede" style={{ color: "var(--ink)" }}>
            wanna get in contact for a role, or just want to talk? flip the phone, say hi,
            and pop a message in my mail.
          </p>
          <div className="contact-links">
            <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer">
              github ↗
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
              linkedin ↗
            </a>
          </div>
        </Reveal>

        <Reveal className="contact-phone" delay={120}>
          <form className={`fp ${open ? "" : "closed"} ${sending ? "sending" : ""}`} onSubmit={send}>
            {/* top half: the screen */}
            <div className="fp-lid" inert={!open}>
              <span className="fp-speaker" aria-hidden="true" />
              <div className="fp-screen">
                <div className="fp-bar" aria-hidden="true">
                  <span>▮▮▮▯ xavier</span>
                  <span>new msg</span>
                </div>
                <label>
                  from:
                  <input
                    ref={nameRef}
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    placeholder="your name"
                  />
                </label>
                <label className="fp-msg">
                  msg:
                  <textarea
                    ref={messageRef}
                    required
                    maxLength={MAX}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="hey! about that grad role..."
                    aria-describedby={countId}
                  />
                </label>
                {/* read out with the message box when it's focused, rather than after every keystroke */}
                <span id={countId} className="fp-count">
                  {message.length}/{MAX}
                </span>
              </div>
            </div>

            <span className="fp-hinge" aria-hidden="true" />

            {/* bottom half: keypad on the inside, cover on the outside; folding it up closes the phone */}
            <div className="fp-base">
              <div className="fp-face fp-keys" inert={!open}>
                <div className="fp-softkeys">
                  <button type="button" className="fp-soft" onClick={flipShut}>
                    close
                  </button>
                  <button type="submit" className="fp-ok" aria-label="Send as email" aria-disabled={sending}>
                    ✉
                  </button>
                  <button type="submit" className="fp-soft" aria-disabled={sending}>
                    send
                  </button>
                </div>
                <div className="fp-pad">
                  <a className="fp-key" href={`mailto:${PROFILE.email}`}>
                    1<small>email</small>
                  </a>
                  <a className="fp-key" href={PROFILE.github} target="_blank" rel="noreferrer">
                    2<small>github</small>
                  </a>
                  <a className="fp-key" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                    3<small>linkedin</small>
                  </a>
                  {QUICK.map((q) => (
                    <button
                      key={q.key}
                      type="button"
                      className="fp-key"
                      onClick={() => {
                        setMessage(q.text);
                        messageRef.current?.focus();
                      }}
                    >
                      {q.key}
                      <small>{q.label}</small>
                    </button>
                  ))}
                </div>
              </div>

              <button
                ref={coverRef}
                type="button"
                className="fp-face fp-cover"
                onClick={flipOpen}
                inert={open}
                aria-label="Open the phone to write a message"
              >
                <span className="fp-camera" aria-hidden="true" />
                <span className="fp-outscreen" aria-hidden="true">
                  <b>✉ 1 new msg</b>
                  <span>tap to open</span>
                </span>
                <span className="fp-logo" aria-hidden="true">xavier</span>
                <span className="fp-tap" aria-hidden="true">click to flip open</span>
              </button>
            </div>
          </form>
          <p className="fp-note">opens your email app with the message ready to send.</p>
        </Reveal>
      </div>
      </div>
    </section>
  );
}
