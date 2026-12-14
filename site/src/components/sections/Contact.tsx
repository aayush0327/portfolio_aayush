"use client";

import { useState } from "react";
import { profile } from "@/data/site";
import SectionTitle from "../ui/SectionTitle";
import Icon from "../ui/Icon";

type Errors = Partial<Record<"name" | "email" | "message", string>>;

/** Contact form with inline validation; opens the visitor's mail client (no backend needed). */
export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const validate = () => {
    const e: Errors = {};
    if (!form.name.trim()) e.name = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Please enter a valid email";
    if (form.message.trim().length < 10) e.message = "A few more words, please";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    const subject = `Opportunity${form.company ? ` at ${form.company}` : ""}, from ${form.name}`;
    const body = `${form.message}\n\n${form.name}\n${form.email}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const field = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value }),
  });

  const input =
    "peer w-full rounded-2xl border bg-panel px-5 pb-3 pt-6 text-white outline-none transition-colors placeholder:text-transparent focus:border-accent";
  const label =
    "pointer-events-none absolute left-5 top-4 origin-left text-sm transition-all peer-focus:top-2 peer-focus:text-xs peer-focus:text-accent peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-xs";

  const contacts = [
    { icon: "mail", label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    { icon: "phone", label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    { icon: "linkedin", label: "LinkedIn", value: "aayush-patel", href: profile.linkedin },
    { icon: "pin", label: "Location", value: profile.location },
  ];

  return (
    <section id="contact" className="section">
      <div className="container-x grid gap-14 lg:grid-cols-2">
        <div>
          <SectionTitle eyebrow="Contact" title="Have A Role In Mind? Let's Talk">
            <p>I&apos;m open to AI engineering roles. The fastest way to reach me is email or LinkedIn.</p>
          </SectionTitle>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {contacts.map((c, i) => {
              const inner = (
                <>
                  <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-accent text-white transition-transform duration-500 group-hover:rotate-[360deg]">
                    <Icon name={c.icon} className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs uppercase tracking-wider">{c.label}</span>
                    <span className="block truncate font-title font-semibold text-white">{c.value}</span>
                  </span>
                </>
              );
              return (
                <li key={c.label} data-reveal="fade-up" style={{ "--d": `${i * 100}ms` } as React.CSSProperties}>
                  {c.href ? (
                    <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="group flex items-center gap-4 rounded-2xl border border-line p-4 transition-colors hover:border-accent">
                      {inner}
                    </a>
                  ) : (
                    <div className="group flex items-center gap-4 rounded-2xl border border-line p-4">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <form onSubmit={submit} noValidate className="glow-card space-y-4 rounded-[32px] p-6 sm:p-10" data-reveal="fade-left">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="relative">
              <input id="c-name" placeholder="Name" className={`${input} ${errors.name ? "border-accent" : "border-line"}`} {...field("name")} />
              <label htmlFor="c-name" className={label}>Your name *</label>
              {errors.name && <p className="mt-1.5 pl-2 text-xs text-error">{errors.name}</p>}
            </div>
            <div className="relative">
              <input id="c-email" type="email" placeholder="Email" className={`${input} ${errors.email ? "border-accent" : "border-line"}`} {...field("email")} />
              <label htmlFor="c-email" className={label}>Email *</label>
              {errors.email && <p className="mt-1.5 pl-2 text-xs text-error">{errors.email}</p>}
            </div>
          </div>
          <div className="relative">
            <input id="c-company" placeholder="Company" className={`${input} border-line`} {...field("company")} />
            <label htmlFor="c-company" className={label}>Company / role</label>
          </div>
          <div className="relative">
            <textarea id="c-msg" rows={5} placeholder="Message" className={`${input} resize-none ${errors.message ? "border-accent" : "border-line"}`} {...field("message")} />
            <label htmlFor="c-msg" className={label}>Message *</label>
            {errors.message && <p className="mt-1.5 pl-2 text-xs text-error">{errors.message}</p>}
          </div>
          <button className="btn w-full">
            Send Message <Icon name="send" className="size-4" />
          </button>
          {sent && <p className="text-center text-sm text-success">Your email app should open with the message ready to send.</p>}
        </form>
      </div>
    </section>
  );
}
