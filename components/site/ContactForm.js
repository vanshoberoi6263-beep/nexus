"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import Icon from "../Icon";

function Field({ id, label, type = "text", textarea, ...rest }) {
  const Tag = textarea ? "textarea" : "input";
  return (
    <div className="fl">
      <Tag id={id} name={id} type={textarea ? undefined : type} placeholder=" " {...rest} />
      <label htmlFor={id}>{label}</label>
      <span className="bar" />
    </div>
  );
}

export default function ContactForm({ services = [], budgets = [], defaultService = "", title = "Tell us about your project" }) {
  const pathname = usePathname();
  const [status, setStatus] = useState({ state: "idle", msg: "" });
  const [service, setService] = useState(defaultService);
  const [budget, setBudget] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = { ...Object.fromEntries(new FormData(form).entries()), service, budget, page: pathname };
    setStatus({ state: "sending", msg: "" });
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      form.reset();
      setBudget("");
      setStatus({ state: "ok", msg: "Thank you! Your message is in — we'll reply within one business day." });
    } catch (err) {
      setStatus({ state: "err", msg: err.message });
    }
  }

  return (
    <motion.form className="form" onSubmit={onSubmit}
      initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
      <div className="form-head">
        <span className="form-ic"><Icon name="Send" size={20} /></span>
        <h3>{title}</h3>
      </div>

      {services.length ? (
        <div>
          <div className="chip-label">I&apos;m interested in</div>
          <div className="chips">
            {services.map((s) => (
              <button type="button" key={s.slug} className={`chip ${service === s.title ? "on" : ""}`} onClick={() => setService(service === s.title ? "" : s.title)}>
                <Icon name={s.icon} size={15} /> {s.title}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="row2">
        <Field id="name" label="Your name" required maxLength={120} autoComplete="name" />
        <Field id="phone" label="Phone (optional)" maxLength={40} autoComplete="tel" />
      </div>
      <Field id="email" label="Email address" type="email" required maxLength={200} autoComplete="email" />
      <Field id="message" label="What are you building?" textarea required minLength={5} maxLength={4000} />

      {budgets.length ? (
        <div>
          <div className="chip-label">Budget</div>
          <div className="chips">
            {budgets.map((b) => (
              <button type="button" key={b} className={`chip ${budget === b ? "on" : ""}`} onClick={() => setBudget(budget === b ? "" : b)}>{b}</button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="hp" aria-hidden="true">
        <label>Leave empty <input name="company_website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <AnimatePresence>
        {status.msg ? (
          <motion.div className={`notice ${status.state === "ok" ? "ok" : "err"}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Icon name={status.state === "ok" ? "CircleCheck" : "HelpCircle"} size={18} /> {status.msg}
          </motion.div>
        ) : null}
      </AnimatePresence>
      <div>
        <button className="btn btn-red" type="submit" disabled={status.state === "sending"}>
          {status.state === "sending" ? "Sending…" : "Send message"} <span className="arrow"><Icon name="ArrowUpRight" size={15} /></span>
        </button>
      </div>
    </motion.form>
  );
}
