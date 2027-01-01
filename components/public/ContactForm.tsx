"use client";

import { useState } from "react";
import { ArrowUpRight, Check, LoaderCircle } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { isEmail } from "@/lib/utils";
import { useI18n } from "../i18n/LanguageProvider";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const { t } = useI18n();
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
      setFeedback(t("contact.formErrNotConnected"));
      return;
    }
    if (honeypot) {
      setStatus("sent");
      setFeedback(t("contact.formReceived"));
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();
    if (cleanName.length < 1 || cleanName.length > 120) {
      setStatus("error");
      setFeedback(t("contact.formErrName"));
      return;
    }
    if (!isEmail(cleanEmail)) {
      setStatus("error");
      setFeedback(t("contact.formErrEmail"));
      return;
    }
    if (cleanMessage.length < 1 || cleanMessage.length > 5000) {
      setStatus("error");
      setFeedback(t("contact.formErrMessage"));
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
      setFeedback(t("contact.formErrSend"));
      return;
    }

    setStatus("sent");
    setFeedback(t("contact.formThanks"));
    setName("");
    setEmail("");
    setMessage("");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="label">
            {t("contact.formName")}
          </label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            className="input"
            placeholder={t("contact.formNamePlaceholder")}
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={120}
            required
            disabled={status === "sending"}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="label">
            {t("contact.formEmail")}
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
          {t("contact.formMessage")}
        </label>
        <textarea
          id="contact-message"
          name="message"
          className="textarea min-h-[11rem]"
          placeholder={t("contact.formMessagePlaceholder")}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={5000}
          required
          disabled={status === "sending"}
        />
        <p className="mt-2 text-end font-mono text-[0.58rem] text-dim">
          <span dir="ltr">{message.length} / 5000</span>
        </p>
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">{t("contact.formHoneypot")}</label>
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
              {t("contact.formSending")}
            </>
          ) : status === "sent" ? (
            <>
              <Check className="h-3.5 w-3.5" />
              {t("contact.formSent")}
            </>
          ) : (
            <>
              {t("contact.formSend")}
              <ArrowUpRight className="dir-flip h-3.5 w-3.5" />
            </>
          )}
        </button>
        <p className="max-w-xs text-xs leading-relaxed text-dim">
          {t("contact.formPrivacy")}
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
