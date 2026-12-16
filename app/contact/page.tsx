"use client";

import React, { useState } from "react";
import Footer from "../components/Footer";
import {
  Copy,
  Check,
  LinkedIn,
  GitHub,
  WhatsApp,
  ArrowUpRight,
  Send,
  Mail,
} from "../components/Icons";
import ScrollReveal from "../components/ScrollReveal";
import { createContactMessage } from "../lib/firestoreService";

const TOPICS = [
  "System Architecture",
  "ERP / Backend Project",
  "IoT & Automation",
  "Technical Advisory",
  "General",
];

export default function ContactPage() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("sandarusbandara110@gmail.com");
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyPhone = () => {
    navigator.clipboard.writeText("+94761183372");
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setSubmitting(true);
    setErrorMsg("");

    try {
      await createContactMessage({
        name: name.trim(),
        email: email.trim(),
        topic,
        message: message.trim(),
      });
      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      console.error("Failed to save contact message:", err);
      setErrorMsg(
        "Couldn't send your message right now. Please try again or reach out directly via email or WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppSend = () => {
    const text = message.trim()
      ? `Hi Sandaruwan, I'm ${name || "reaching out"} (${topic}).\n\n${message}`
      : `Hi Sandaruwan, I'd like to connect regarding ${topic}.`;
    window.open(
      `https://wa.me/94761183372?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#08090d] dark:text-zinc-100 flex flex-col">
      <main className="flex-1 pt-24 pb-16 sm:pt-32 sm:pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Header */}
          <div className="max-w-2xl mb-10">
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
              Contact
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Have a project in mind, need help with system architecture, or want to discuss a technical problem? Reach out directly or send a note below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Direct Channels */}
            <div className="lg:col-span-5 space-y-5">
              <ScrollReveal direction="up">
                <div className="rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 divide-y divide-zinc-200/80 dark:divide-zinc-800/80 overflow-hidden">
                  {/* Email Row */}
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 mb-0.5">
                        Email
                      </div>
                      <a
                        href="mailto:sandarusbandara110@gmail.com"
                        className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 hover:underline truncate max-w-full"
                      >
                        <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span className="truncate">sandarusbandara110@gmail.com</span>
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 transition-colors shrink-0"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-zinc-400" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Phone / WhatsApp Row */}
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 mb-0.5">
                        Phone / WhatsApp
                      </div>
                      <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono font-medium text-zinc-900 dark:text-zinc-100">
                        <WhatsApp className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                        <span>+94 76 118 3372</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyPhone}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 transition-colors"
                      >
                        {copiedPhone ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-zinc-400" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <a
                        href="https://wa.me/94761183372?text=Hi%20Sandaruwan,%20I'd%20like%20to%20connect."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-medium text-zinc-800 dark:text-zinc-200 transition-colors"
                      >
                        <span>Chat</span>
                        <ArrowUpRight className="w-3 h-3 text-zinc-400" />
                      </a>
                    </div>
                  </div>

                  {/* LinkedIn Row */}
                  <a
                    href="https://linkedin.com/in/sandaruwan-bandara"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 flex items-center justify-between gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <LinkedIn className="w-4 h-4 text-[#0a66c2] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          LinkedIn
                        </div>
                        <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                          /in/sandaruwan-bandara
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors shrink-0" />
                  </a>

                  {/* GitHub Row */}
                  <a
                    href="https://github.com/SandaruwanB"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 flex items-center justify-between gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <GitHub className="w-4 h-4 text-zinc-800 dark:text-zinc-200 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          GitHub
                        </div>
                        <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                          @SandaruwanB
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors shrink-0" />
                  </a>
                </div>
              </ScrollReveal>
            </div>

            {/* Right Column: Clean Message Composer */}
            <div className="lg:col-span-7">
              <ScrollReveal delay={60}>
                <div className="p-6 sm:p-7 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90">
                  <div className="mb-5">
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
                      Send a message
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Select a topic and share a brief summary — I usually reply within a day.
                    </p>
                  </div>

                  {submitted ? (
                    <div className="p-6 rounded-lg bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-center space-y-3">
                      <div className="w-9 h-9 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center mx-auto">
                        <Check className="w-4 h-4" />
                      </div>
                      <div className="text-sm font-semibold text-zinc-900 dark:text-white">
                        Message received
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
                        Thanks for reaching out. Your message has been saved and I&apos;ll get back to you via email soon.
                      </p>
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => setSubmitted(false)}
                          className="px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                        >
                          Send another message
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                      {/* Topic Chips */}
                      <div>
                        <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mb-2">
                          Topic
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {TOPICS.map((item) => {
                            const active = topic === item;
                            return (
                              <button
                                key={item}
                                type="button"
                                onClick={() => setTopic(item)}
                                className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                                  active
                                    ? "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 font-medium"
                                    : "bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600"
                                }`}
                              >
                                {item}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="contact-name"
                            className="block text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mb-1.5"
                          >
                            Name
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            required
                            maxLength={120}
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name or company"
                            className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-colors"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="contact-email"
                            className="block text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mb-1.5"
                          >
                            Email
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            required
                            maxLength={254}
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@company.com"
                            className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-message"
                          className="block text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mb-1.5"
                        >
                          Message
                        </label>
                        <textarea
                          id="contact-message"
                          rows={5}
                          required
                          maxLength={5000}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Share a quick overview of the project or technical problem you'd like to discuss..."
                          className="w-full px-3 py-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 resize-none leading-relaxed transition-colors"
                        />
                      </div>

                      {errorMsg && (
                        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400">
                          {errorMsg}
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 text-xs font-semibold transition-colors disabled:opacity-60"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{submitting ? "Sending..." : "Send Message"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleWhatsAppSend}
                          className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-medium transition-colors"
                        >
                          <WhatsApp className="w-3.5 h-3.5 text-[#25D366]" />
                          <span>WhatsApp</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
