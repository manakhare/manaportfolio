"use client";

import { useId, useState, type FormEvent } from "react";

// A blank postcard addressed to Mana: write a subject and a message, then send
// it from your own email app (mailto) or open it in Gmail. Nothing is sent from
// this site. Without JavaScript the form still opens the email app.
export default function WriteToMe({ email, className = "" }: { email: string; className?: string }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const id = useId();
  const enc = encodeURIComponent;
  const query = [subject && `subject=${enc(subject)}`, body && `body=${enc(body)}`].filter(Boolean).join("&");
  const mailto = `mailto:${email}${query ? `?${query}` : ""}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(email)}&su=${enc(subject)}&body=${enc(body)}`;

  const send = (e: FormEvent) => {
    e.preventDefault();
    window.location.href = mailto;
  };

  return (
    <form className={`write-card ${className}`} action={`mailto:${email}`} method="get" onSubmit={send} aria-labelledby={`${id}-title`}>
      <p id={`${id}-title`} className="write-title">
        Write me a postcard
      </p>
      <p className="write-to">
        <span>To</span> {email}
      </p>
      <label className="write-field">
        <span>Subject</span>
        <input name="subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Hello from the shore" autoComplete="off" />
      </label>
      <label className="write-field">
        <span>Message</span>
        <textarea name="body" value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="Tell me about your idea, role or question…" />
      </label>
      <div className="write-actions">
        <button type="submit" className="page-pill write-send">
          Send from my email app
        </button>
        <a href={gmail} target="_blank" rel="noreferrer" className="page-pill">
          Open in Gmail ↗
        </a>
      </div>
    </form>
  );
}
