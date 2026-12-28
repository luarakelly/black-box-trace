import { useMemo, useState, type SyntheticEvent } from "react";

import {
  AppWindow, ArrowLeft, ArrowRight, Bell, Box, CalendarCheck, Check, ChevronLeft, ChevronRight, ClipboardList,
  CreditCard, Database, Languages, Mail, MapPin, MessageCircle, Minus, MonitorSmartphone, Plus, ShoppingBag,
  ShoppingCart, Smartphone, Sparkles, UserCog, Users, X,
} from "lucide-react";

import {
  EXTRAS, INTERNAL_APP_PRICE, PACKAGES, eur, summarize, type Choice, type ExtraIcon,
} from "../../lib/services";

const ICONS: Record<ExtraIcon, typeof Mail> = {
  mail: Mail, bell: Bell, calendar: CalendarCheck, clipboard: ClipboardList, bag: ShoppingBag, card: CreditCard,
  pin: MapPin, userCog: UserCog, database: Database, users: Users, languages: Languages, phone: Smartphone,
  screens: MonitorSmartphone, chat: MessageCircle, box: Box,
};

const ACCESS_KEY = import.meta.env.PUBLIC_WEB3FORMS_KEY;
const SLOTS = ["Morning", "Midday", "Afternoon"];
const STEP_NAMES = ["Services", "Day", "Details"];
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

type Status = { kind: "idle" | "sending" | "sent" | "error"; text?: string };

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
/** a talk can be booked on a weekday, from tomorrow on */
function bookable(d: Date, today: Date) {
  const wd = d.getDay();
  return wd !== 0 && wd !== 6 && d > today && !sameDay(d, today);
}
const dayLabel = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

/**
 * The services page's shop: the two basic services, the additional services, the cart, and booking a time to
 * talk about them in three steps (check the services, pick a day, leave your details). The booking is emailed
 * to me by Web3Forms, like the contact form; nothing is paid here.
 */
export function ServiceBuilder() {
  const [choice, setChoice] = useState<Choice>({ pkg: null, extras: [], apps: 0, custom: false });
  // "I'm not sure yet": booking a talk without choosing a service
  const [notSure, setNotSure] = useState(false);
  // what Continue says when something is missing
  const [hint, setHint] = useState("");
  const sum = useMemo(() => summarize(choice), [choice]);

  const toggleExtra = (id: string) =>
    setChoice((c) => ({ ...c, extras: c.extras.includes(id) ? c.extras.filter((x) => x !== id) : [...c.extras, id] }));

  // booking
  const today = useMemo(() => new Date(), []);
  const [step, setStep] = useState(0);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [day, setDay] = useState<Date | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const cells = useMemo(() => {
    const first = (month.getDay() + 6) % 7; // Monday first
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  }, [month]);
  const atFirstMonth = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();
  // the steps can be visited in order: Day any time, Details once a day and a time are picked
  const canGo = (s: number) => s <= 1 || !!(day && slot);
  const hasServices = sum.lines.length > 0;
  // the full-stack package includes extras: how many of them are still to choose
  const freeLeft = (sum.pkg?.freeExtras ?? 0) - sum.free.size;
  const go = (s: number) => {
    setHint("");
    setStep(s);
  };
  const continueFromServices = () => (hasServices || notSure ? go(1) : setHint("Choose a service first, or say that you are not sure yet."));
  const continueFromDay = () => (!day ? setHint("Choose a day.") : !slot ? setHint("Choose a time of the day.") : go(2));

  async function send(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!ACCESS_KEY) {
      setStatus({ kind: "error", text: "Booking isn't connected yet. Please write to me with the contact form for now." });
      return;
    }
    const data = new FormData(form);
    if (data.get("botcheck")) return;
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: `[Booking] ${data.get("name")}, ${day ? dayLabel(day) : ""} ${slot ?? ""}`,
          from_name: "My Workstation booking",
          name: data.get("name"),
          email: data.get("email"),
          phone: data.get("phone"),
          day: day ? dayLabel(day) : "",
          time: slot,
          services: sum.lines.map((l) => `${l.name}: ${l.price}`).join("\n") || (notSure ? "Not sure yet" : "Nothing chosen yet"),
          price: sum.price,
          fee: sum.fee ? `${eur(sum.fee)} / month` : "",
          message: data.get("message"),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (!res.ok || !json.success) throw new Error(json.message || `status ${res.status}`);
      setStatus({ kind: "sent", text: "Thank you! I answer by email, usually within 24 hours, and we agree on the exact time." });
    } catch {
      setStatus({ kind: "error", text: "Sorry, the booking couldn't be sent. Please try again in a moment." });
    }
  }

  return (
    <>
      <section id="prices" className="pf-section sv-shop" aria-labelledby="sv-basic">
        <h2 id="sv-basic" className="section-heading connect-head">Basic services</h2>
        <ul className="sv-packages">
          {PACKAGES.map((p) => {
            const chosen = choice.pkg === p.id;
            return (
              <li key={p.id} className="pf-plan sheet sv-package" data-chosen={chosen || undefined}>
                <span className="peg-hook" aria-hidden="true" />
                {/* the name, what it is for and the price, on a dark green band */}
                <div className="sv-pkg-head">
                  <h3>{p.name}</h3>
                  <p className="sv-package-text">{p.text}</p>
                  <p className="pf-price">{eur(p.price)}</p>
                </div>
                <p className="sv-fee"><b>Fee: {eur(p.fee)} / month</b><small>for updates, backups and small changes</small></p>
                <ul>{p.features.map((f) => <li key={f}><Check size={16} aria-hidden="true" /> {f}</li>)}</ul>
                <button
                  type="button"
                  className={chosen ? "sv-choose is-chosen" : "sv-choose"}
                  aria-pressed={chosen}
                  onClick={() => setChoice((c) => ({ ...c, pkg: chosen ? null : p.id }))}
                >
                  {chosen ? <><Check size={16} aria-hidden="true" /> In your cart</> : "Choose this"}
                </button>
              </li>
            );
          })}
        </ul>

        <h2 id="extras" className="section-heading connect-head pf-gap">Additional services</h2>
        <ul className="sv-extras">
          {EXTRAS.map((e) => {
            const Icon = ICONS[e.icon];
            const on = e.included || choice.extras.includes(e.id);
            const label = e.included || sum.free.has(e.id) ? "Included" : eur(e.price);
            return (
              <li key={e.id}>
                <button
                  type="button"
                  className="sv-extra"
                  aria-pressed={on}
                  disabled={e.included}
                  onClick={() => toggleExtra(e.id)}
                >
                  <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
                  <span className="sv-extra-text"><b>{e.name}</b><span>{label}</span></span>
                  <span className="sv-mark" aria-hidden="true">{on ? <Check size={16} /> : <Plus size={16} />}</span>
                </button>
              </li>
            );
          })}
          <li className="sv-wide">
            <button type="button" className="sv-extra" aria-pressed={choice.custom} onClick={() => setChoice((c) => ({ ...c, custom: !c.custom }))}>
              <Sparkles size={20} strokeWidth={1.6} aria-hidden="true" />
              <span className="sv-extra-text"><b>Custom feature</b><span>Ask for a price</span></span>
              <span className="sv-mark" aria-hidden="true">{choice.custom ? <Check size={16} /> : <Plus size={16} />}</span>
            </button>
          </li>
          <li className="sv-wide">
            <div className="sv-extra sv-apps" data-on={choice.apps > 0 || undefined}>
              <AppWindow size={20} strokeWidth={1.6} aria-hidden="true" />
              <span className="sv-extra-text">
                <b id="sv-apps">Internal apps</b>
                <span>One more app for another role in your company, for example technicians or engineers</span>
              </span>
              <span className="sv-apps-price">{eur(INTERNAL_APP_PRICE)} per additional app</span>
              <span className="sv-stepper" role="group" aria-labelledby="sv-apps">
                <button type="button" aria-label="One app less" disabled={choice.apps === 0} onClick={() => setChoice((c) => ({ ...c, apps: Math.max(0, c.apps - 1) }))}>
                  <Minus size={16} aria-hidden="true" />
                </button>
                <output aria-live="polite">{choice.apps}</output>
                <button type="button" aria-label="One app more" onClick={() => setChoice((c) => ({ ...c, apps: Math.min(9, c.apps + 1) }))}>
                  <Plus size={16} aria-hidden="true" />
                </button>
              </span>
            </div>
          </li>
        </ul>

        {/* follows the screen's bottom while the services are in view */}
        <div className="sv-cartbar" role="status" aria-live="polite">
          <span className="sv-cart-icon">
            <ShoppingCart size={22} aria-hidden="true" />
            {sum.count > 0 && <span className="sv-count">{sum.count}<span className="sr-only"> in your cart</span></span>}
          </span>
          {hasServices ? (
            <>
              <b className="sv-total">{sum.price}</b>
              <span className="sv-cart-fee">{sum.fee > 0 ? `and ${eur(sum.fee)} / month` : "no monthly fee"}</span>
            </>
          ) : (
            <>
              <b className="sv-total sv-cart-empty">Your cart is empty</b>
              <span className="sv-cart-fee">Choose what you need</span>
            </>
          )}
          <a className="btn-cta sv-book-link" href="#book" data-empty={!hasServices || undefined}>Book a time</a>
        </div>
      </section>

      <section id="book" className="pf-section" aria-labelledby="sv-book">
        <h2 id="sv-book" className="section-heading connect-head">Book a time</h2>
        <div className="sv-book">
          <div className="sheet sv-wizard">
            <ol className="sv-steps">
              {STEP_NAMES.map((s, i) => (
                <li key={s}>
                  <button type="button" aria-current={step === i ? "step" : undefined} disabled={!canGo(i) || status.kind === "sent"} onClick={() => go(i)}>
                    {i + 1}. {s}
                  </button>
                </li>
              ))}
            </ol>

            {step === 0 && (
              <div className="sv-panel">
                {hasServices ? (
                  <>
                    <h3>Check your services</h3>
                    <ul className="sv-lines">
                      {sum.lines.map((l) => (
                        <li key={l.key}>
                          <span>{l.name}</span>
                          <b>{l.price}</b>
                          <button type="button" aria-label={`Remove ${l.name}`} onClick={() => l.remove && setChoice(l.remove())}>
                            <X size={16} aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                    {!sum.pkg && (
                      <p className="sv-note">
                        These go into the website you already have. No website yet?{" "}
                        <button type="button" className="sv-link" onClick={() => setChoice((c) => ({ ...c, pkg: "fullstack" }))}>
                          Add the full-stack package
                        </button>
                      </p>
                    )}
                    {sum.pkg && freeLeft > 0 && (
                      <p className="sv-note">
                        One additional service is included. <a className="sv-link" href="#extras">Choose yours</a>
                      </p>
                    )}
                  </>
                ) : notSure ? (
                  <>
                    <h3>You're not sure yet</h3>
                    <p className="sv-note">That's fine. Tell me what takes your time, and we find the right service together.</p>
                    <div className="sv-choices">
                      <a className="sv-btn-line" href="#prices" onClick={() => setNotSure(false)}>Choose from the services</a>
                    </div>
                  </>
                ) : (
                  <>
                    <h3>Choose a service first</h3>
                    <p className="sv-note">Add what you need from the services, or tell me that you don't know yet.</p>
                    <div className="sv-choices">
                      <a className="sv-btn-dark" href="#prices">See the services</a>
                      <button type="button" className="sv-btn-line" onClick={() => { setNotSure(true); setHint(""); }}>
                        I'm not sure yet
                      </button>
                    </div>
                  </>
                )}
                <div className="sv-nav">
                  {hint && <p className="sv-hint" role="status">{hint}</p>}
                  <button type="button" className="btn-accent sv-next" onClick={continueFromServices}>
                    Continue <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="sv-panel">
                <h3>When can we talk?</h3>
                <div className="sv-cal">
                  <div className="sv-cal-head">
                    <b>{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b>
                    <button type="button" aria-label="Previous month" disabled={atFirstMonth} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
                      <ChevronLeft size={18} aria-hidden="true" />
                    </button>
                    <button type="button" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="sv-days" role="grid" aria-label="Days">
                    {WEEKDAYS.map((w) => <span key={w} className="sv-wd" aria-hidden="true">{w}</span>)}
                    {cells.map((d, i) =>
                      d ? (
                        <button
                          key={i}
                          type="button"
                          className="sv-day"
                          disabled={!bookable(d, today)}
                          aria-pressed={!!day && sameDay(d, day)}
                          aria-label={dayLabel(d)}
                          onClick={() => { setDay(d); setHint(""); }}
                        >
                          {d.getDate()}
                        </button>
                      ) : (
                        <span key={i} />
                      ),
                    )}
                  </div>
                  <div className="sv-slots" role="group" aria-label="Time of day">
                    {SLOTS.map((s) => (
                      <button key={s} type="button" aria-pressed={slot === s} onClick={() => { setSlot(s); setHint(""); }}>{s}</button>
                    ))}
                  </div>
                </div>
                <div className="sv-nav">
                  <button type="button" className="sv-back" onClick={() => go(0)}><ArrowLeft size={16} aria-hidden="true" /> Back</button>
                  {hint && <p className="sv-hint" role="status">{hint}</p>}
                  <button type="button" className="btn-accent sv-next" onClick={continueFromDay}>
                    Continue <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <form className="sv-panel" onSubmit={send}>
                {status.kind === "sent" ? (
                  <div role="status">
                    <h3>Your booking is sent</h3>
                    <p className="sv-sent">{status.text}</p>
                  </div>
                ) : (
                  <>
                    <h3>Your details</h3>
                    <div className="sv-fields">
                      <label>Name<input name="name" required autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></label>
                      <label>Email<input name="email" type="email" required autoComplete="email" maxLength={200} /></label>
                      <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
                    </div>
                    <label className="sv-need">Anything I should know? (optional)<textarea name="message" rows={3} maxLength={5000} /></label>
                    <input type="checkbox" name="botcheck" className="sr-only" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                    <div className="sv-nav">
                      <button type="button" className="sv-back" onClick={() => go(1)}><ArrowLeft size={16} aria-hidden="true" /> Back</button>
                      {status.kind === "error" && <p className="sv-hint is-error" role="alert">{status.text}</p>}
                      <button type="submit" className="btn-cta sv-next" disabled={status.kind === "sending"}>
                        {status.kind === "sending" ? "Sending…" : "Send booking"}
                      </button>
                    </div>
                  </>
                )}
              </form>
            )}
          </div>

          <aside className="sheet sv-summary" aria-labelledby="sv-yours">
            <h3 id="sv-yours">Your booking</h3>
            <dl className="sv-when">
              <div><dt>Day</dt><dd>{day ? dayLabel(day) : ""}</dd></div>
              <div><dt>Time</dt><dd>{slot ?? ""}</dd></div>
              <div><dt>Name</dt><dd>{name}</dd></div>
            </dl>
            <p className="sv-sum-label">Services</p>
            <ul className="sv-sum-lines">
              {sum.lines.map((l) => <li key={l.key}><b>{l.name}</b><span>{l.price === "Ask for a price" ? "Ask" : l.price}</span></li>)}
              {!hasServices && notSure && <li><b>Not sure yet</b></li>}
            </ul>
            <div className="sv-sum-total">
              <span>Price</span>
              <b className="sv-sum-price">{hasServices ? sum.price : notSure ? "After we talk" : ""}</b>
              {sum.fee > 0 && (
                <>
                  <span>Fee</span>
                  <b>{eur(sum.fee)} / month</b>
                </>
              )}
            </div>
            <p className="sv-sum-note">Nothing to pay now. I confirm the price before we start.</p>
          </aside>
        </div>
      </section>
    </>
  );
}
