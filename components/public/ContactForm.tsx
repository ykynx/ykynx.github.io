"use client";

import { useState } from "react";
import { ArrowUpRight, Check, LoaderCircle } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { isEmail } from "@/lib/utils";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");
  const client = getSupabaseBrowserClient();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) {
      setStatus("error");
      setFeedback("The contact channel is not connected in this build.");
      return;
    }
    if (honeypot) {
      setStatus("sent");
      setFeedback("Message received.");
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();
    if (cleanName.length < 1 || cleanName.length > 120) {
      setStatus("error");
      setFeedback("Please enter your name (up to 120 characters).");
      return;
    }
    if (!isEmail(cleanEmail)) {
      setStatus("error");
      setFeedback("Please enter a valid email address.");
      return;
    }
    if (cleanMessage.length < 1 || cleanMessage.length > 5000) {
      setStatus("error");
      setFeedback("Please write a message between 1 and 5,000 characters.");
      return;
    }

    setStatus("sending");
    setFeedback("");
    const { error } = await client.from("messages").insert({
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
    });

    if (error) {
      setStatus("error");
      setFeedback("The message could not be sent. Please try again in a moment.");
      return;
    }

    setStatus("sent");
    setFeedback("Thank you — your message has been received.");
    setName("");
    setEmail("");
    setMessage("");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="label">
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            className="input"
            placeholder="Your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={120}
            required
            disabled={status === "sending"}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="label">
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            className="input"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            maxLength={254}
            required
            disabled={status === "sending"}
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="label">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          className="textarea min-h-[11rem]"
          placeholder="Write your message here…"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={5000}
          required
          disabled={status === "sending"}
        />
        <p className="mt-2 text-right font-mono text-[0.58rem] text-dim">
          {message.length} / 5000
        </p>
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          id="contact-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
          {status === "sending" ? (
            <>
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
              Sending
            </>
          ) : status === "sent" ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Message sent
            </>
          ) : (
            <>
              Send message
              <ArrowUpRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
        <p className="max-w-xs text-xs leading-relaxed text-dim">
          Your note is stored privately and is visible only to the site owner.
        </p>
      </div>

      <p
        role="status"
        aria-live="polite"
        className={`min-h-5 text-sm ${
          status === "error" ? "text-danger" : status === "sent" ? "text-success" : "text-muted"
        }`}
      >
        {feedback}
      </p>
    </form>
  );
}
