import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

import {
  AppWindow, ArrowLeft, ArrowRight, BellRing, Box, CalendarCheck, Check, ChevronLeft, ChevronRight, ClipboardList, CreditCard, Database, Languages, MailCheck, MapPin,
  MessageCircle, Minus, MonitorSmartphone, Plus, ShoppingBag, ShoppingCart, Smartphone, Sparkles, UserRoundCog, UsersRound, Workflow, X, type LucideIcon,
} from "lucide-react";

import { Section, Text } from "@luarakelly/intrinsic-ui";

import {
  APP_PRICE, AUTOMATIONS, chooseStart, eur, FEATURES, inPackage, isEmpty, MAX_APPS, NOTHING, packageOf, PACKAGES, priceText, quote, readPick, setApps, toggleFeature, type Choice, type FeatureId,
} from "../../lib/plans";
import { sendToMe, type SendStatus } from "../../lib/send";

const STEPS = ["Services", "Day", "Details"];
const TIMES = ["Morning", "Midday", "Afternoon"];
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS_AHEAD = 3;

const goTo = (id: string) => document.getElementById(id)?.scrollIntoView();
const longDay = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

type Set = (next: (c: Choice) => Choice) => void;

/**
 * The prices and the booking, one island because they share the choice: the cards choose, the cart at the edge of the window counts
 * along, and the booking's three steps (services, day, details) end in an email to me with the calculated price.
 * A link can bring a choice with it: /services?pick=fullstack,booking#book, or [data-pick] on this page.
 */
export default function Booking() {
  const [choice, setChoice] = useState<Choice>(NOTHING);
  const [step, setStep] = useState(0);
  const sum = useMemo(() => quote(choice), [choice]);
  const count = sum.lines.length;

  useEffect(() => {
    const pick = (ids: string) => {
      setChoice(readPick(ids));
      setStep(0);
    };
    const asked = new URLSearchParams(window.location.search).get("pick");
    // the address is only known in the browser, after the static page is up
    if (asked) pick(asked);
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLElement>("[data-pick]");
      if (!link?.dataset.pick) return;
      e.preventDefault();
      pick(link.dataset.pick);
      requestAnimationFrame(() => goTo("book"));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const change: Set = (next) => {
    setChoice(next);
    setStep(0);
  };

  return (
    <>
      <Section id="prices" className="pf-section" aria-labelledby="sv-basic">
        <Text as="h2" id="sv-basic" className="section-heading">Basic services</Text>
        <Packages choice={choice} change={change} />
        <Text as="h2" id="sv-more" className="section-heading sv-more">Add what you need</Text>
        <Additional choice={choice} change={change} />
        <Cart count={count} price={count ? priceText(sum) : ""} />
      </Section>
      <Section id="book" className="pf-section" aria-labelledby="sv-book">
        <Text as="h2" id="sv-book" className="section-heading">Book a time</Text>
        <Steps choice={choice} setChoice={setChoice} step={step} setStep={setStep} />
      </Section>
    </>
  );
}

/** the two ways to start */
function Packages({ choice, change }: { choice: Choice; change: Set }) {
  return (
    <ul className="pf-plans">
      {PACKAGES.map((p) => {
        const on = choice.start === p.id;
        return (
          <li key={p.id} className="pf-plan sheet" data-on={on || undefined}>
            <span className="pin" aria-hidden="true" />
            <div className="ink">
              <h3>{p.name}</h3>
              <p>{p.text}</p>
              <p className="pf-price">{eur(p.price)}</p>
            </div>
            <p className="pf-care"><b>Fee: {eur(p.fee)} / month</b> for updates, backups and small changes</p>
            <ul>{p.has.map((f) => <li key={f}><Check size={18} aria-hidden="true" /> {f}</li>)}</ul>
            <button type="button" className="btn-accent sv-choose" aria-pressed={on} onClick={() => change((c) => chooseStart(c, p.id))}>
              {on ? <><Check size={18} aria-hidden="true" /> In your cart</> : "Choose this"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

const ICONS: Record<FeatureId, LucideIcon> = {
  email: MailCheck, alerts: BellRing, booking: CalendarCheck, ordering: ClipboardList, cart: ShoppingBag, payments: CreditCard, tracking: MapPin,
  "admin-front": UserRoundCog, "admin-back": Database, "users-front": UsersRound, "users-back": Database, language: Languages, pwa: Smartphone, screens: MonitorSmartphone,
  chatbot: MessageCircle, "3d": Box,
};

/** The cart, a tab at the right edge of the window while the prices are on the screen: how many things are chosen; it leads to the booking. */
function Cart({ count, price }: { count: number; price: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "-50% 0px" });
    seen.observe(ref.current!.closest("section")!);
    return () => seen.disconnect();
  }, []);
  const says = count ? `${count} ${count === 1 ? "service" : "services"}, ${price}` : "empty";
  return (
    <>
      <button ref={ref} type="button" className="sv-cart" data-near={near || undefined} data-on={count > 0 || undefined} aria-label={`Your cart: ${says}. Book a time`} title="Book a time" onClick={() => goTo("book")}>
        <ShoppingCart size={26} strokeWidth={1.8} aria-hidden="true" />
        {count > 0 && <i key={count}>{count}</i>}
      </button>
      <p role="status" className="sr-only">Your cart: {says}</p>
    </>
  );
}

const TABS = [
  { id: "automations", name: "Automations", text: "Work that happens by itself, so nobody has to remember it.", features: FEATURES.filter((f) => AUTOMATIONS.includes(f.id)) },
  { id: "services", name: "Additional services", text: "New parts for your site or app.", features: FEATURES.filter((f) => !AUTOMATIONS.includes(f.id)) },
];

/** everything that can be added, each with one press: the automations in one tab and the other services in the next */
function Additional({ choice, change }: { choice: Choice; change: Set }) {
  const [tab, setTab] = useState(TABS[0].id);
  const free = quote(choice).lines.find((l) => l.free)?.id;
  // someone who was not sure and now chooses is sure
  const sure = (c: Choice) => (c.start === "unsure" ? null : c.start);
  const chosen = (id: string) => {
    const those = TABS.find((t) => t.id === id)!.features.filter((f) => choice.features.includes(f.id)).length;
    return those + (id === "automations" ? +choice.automation : +choice.custom + +!!choice.apps);
  };
  // the arrow keys go from tab to tab, as in every list of tabs
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = TABS.findIndex((t) => t.id === tab);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const { id } = TABS[(to + TABS.length) % TABS.length];
    setTab(id);
    document.getElementById(`tab-${id}`)?.focus();
  };
  return (
    <div className="sv-add">
      <div className="sv-tabs" role="tablist" aria-labelledby="sv-more" onKeyDown={onKey}>
        {TABS.map(({ id, name }) => (
          <button key={id} type="button" role="tab" id={`tab-${id}`} aria-controls={`panel-${id}`} aria-selected={id === tab} tabIndex={id === tab ? 0 : -1} onClick={() => setTab(id)}>
            {name}{chosen(id) > 0 && <i>{chosen(id)}<span className="sr-only"> chosen</span></i>}
          </button>
        ))}
      </div>
      {TABS.map(({ id, text, features }) => (
        <div key={id} role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={id !== tab} className="sv-panel">
          <p>{text}</p>
          <ul className="sv-extras">
            {features.map((f) => (
              <li key={f.id}>
                <Extra icon={ICONS[f.id]} name={f.name} price={f.id === free || inPackage(choice, f.id) ? "Included" : eur(f.price)} on={choice.features.includes(f.id) || inPackage(choice, f.id)} fixed={inPackage(choice, f.id)} onPress={() => change((c) => toggleFeature(c, f.id))} />
              </li>
            ))}
            {id === "automations"
              ? <li><Extra icon={Workflow} name="Custom automation" price="Ask for a price" on={choice.automation} onPress={() => change((c) => ({ ...c, automation: !c.automation, start: sure(c) }))} /></li>
              : <li><Extra icon={Sparkles} name="Custom feature" price="Ask for a price" on={choice.custom} onPress={() => change((c) => ({ ...c, custom: !c.custom, start: sure(c) }))} /></li>}
          </ul>
          {id === "services" && (
            <div className="sv-apps">
              <AppWindow size={26} strokeWidth={1.6} aria-hidden="true" />
              <p><b>Internal apps</b> One more app for another role in your company, for example technicians or engineers</p>
              <strong>{eur(APP_PRICE)} per additional app</strong>
              <div>
                <button type="button" aria-label="One app less" disabled={!choice.apps} onClick={() => change((c) => setApps(c, c.apps - 1))}><Minus size={18} aria-hidden="true" /></button>
                <output aria-label="Internal apps">{choice.apps}</output>
                <button type="button" aria-label="One app more" disabled={choice.apps >= MAX_APPS} onClick={() => change((c) => setApps(c, c.apps + 1))}><Plus size={18} aria-hidden="true" /></button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** `fixed`: part of the chosen package, so there is nothing to press */
function Extra({ icon: Icon, name, price, on, fixed, onPress }: { icon: LucideIcon; name: string; price: string; on: boolean; fixed?: boolean; onPress: () => void }) {
  return (
    <button type="button" className="sv-extra" aria-pressed={on} disabled={fixed} onClick={onPress}>
      <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
      <span>{name}<b>{price}</b></span>
      <i>{on ? <Check size={20} aria-hidden="true" /> : <Plus size={20} aria-hidden="true" />}</i>
    </button>
  );
}

type StepsProps = { choice: Choice; setChoice: Set; step: number; setStep: (n: number) => void };

function Steps({ choice, setChoice, step, setStep }: StepsProps) {
  const [day, setDay] = useState<Date | null>(null);
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<SendStatus>({ kind: "idle" });
  const [need, setNeed] = useState("");
  const pane = useRef<HTMLDivElement>(null);
  const sum = quote(choice);
  const unsure = choice.start === "unsure";
  const ready = unsure || !isEmpty(choice);
  const price = unsure ? "After we talk" : ready ? priceText(sum) : "";
  const sent = status.kind === "sent";
  // features without a package
  const onOwnSite = !packageOf(choice.start) && choice.features.length > 0;
  const asksMore = onOwnSite || choice.custom || choice.automation || unsure;

  const move = (n: number) => {
    setNeed("");
    setStep(n);
    requestAnimationFrame(() => pane.current?.querySelector<HTMLElement>(":scope > h3, form:not([hidden]) h3")?.focus({ preventScroll: true }));
  };
  const forward = () => {
    if (step === 0 && !ready) return setNeed("Choose a service first, or say that you are not sure yet.");
    if (step === 1 && !(day && time)) return setNeed(day ? "Choose a time of the day." : "Choose a day.");
    move(step + 1);
  };

  const remove = (id: string) =>
    setChoice((c) => {
      if (id === "apps") return setApps(c, 0);
      if (id === "custom" || id === "automation") return { ...c, [id]: false };
      const feature = c.features.find((f) => f === id);
      return feature ? toggleFeature(c, feature) : { ...c, start: null, apps: 0 };
    });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ready) return move(0);
    if (!(day && time)) return move(1);
    const data = new FormData(e.currentTarget);
    if (data.get("botcheck")) return; // the hidden field only bots fill in
    setStatus({ kind: "sending" });
    const services = unsure ? "Not sure yet" : sum.lines.map((l) => `${l.name}: ${l.free ? "included" : l.price === null ? "to be priced" : eur(l.price)}`).join("\n");
    setStatus(await sendToMe({
      subject: `[Booking] ${longDay(day)}, ${time.toLowerCase()}`,
      from_name: "My Workstation booking form",
      name: data.get("name"), email: data.get("email"), phone: data.get("phone"),
      services, price, monthly_fee: sum.fee ? eur(sum.fee) : "none",
      goes_into: onOwnSite ? "a website they already have" : "a new one",
      day: longDay(day), time,
      message: data.get("message"),
    }));
  }

  return (
    <div className="sv-book">
      <div className="sv-flow sheet">
        <ol className="sv-steps">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button type="button" aria-current={i === step && !sent ? "step" : undefined} disabled={i > step || sent} onClick={() => move(i)}>{i + 1}. {s}</button>
            </li>
          ))}
        </ol>

        <div ref={pane} className="sv-pane">
          {sent ? (
            <><h3 tabIndex={-1}>Your booking is sent</h3><p role="status">Thank you! I answer by email, usually within 24 hours, and we agree on the exact time.</p></>
          ) : step === 0 ? (
            !ready ? (
              <>
                <h3 tabIndex={-1}>Choose a service first</h3>
                <p>Add what you need from the services, or tell me that you don't know yet.</p>
                <div className="sv-row">
                  <button type="button" className="btn-accent" onClick={() => goTo("prices")}>See the services</button>
                  <button type="button" className="sv-line" onClick={() => { setChoice((c) => ({ ...c, start: "unsure" })); setNeed(""); }}>I'm not sure yet</button>
                </div>
              </>
            ) : unsure ? (
              <>
                <h3 tabIndex={-1}>You're not sure yet</h3>
                <p>That's fine. Tell me what takes your time, and we find the right service together.</p>
                <button type="button" className="sv-line" onClick={() => { setChoice(() => NOTHING); goTo("prices"); }}>Choose from the services</button>
              </>
            ) : (
              <>
                <h3 tabIndex={-1}>Check your services</h3>
                <ul className="sv-lines">
                  {sum.lines.map((l) => (
                    <li key={l.id}>
                      <span>{l.name}</span>
                      <b>{l.free ? "Included" : l.price === null ? "Ask for a price" : eur(l.price)}</b>
                      <button type="button" aria-label={`Remove ${l.name}`} onClick={() => remove(l.id)}><X size={18} aria-hidden="true" /></button>
                    </li>
                  ))}
                </ul>
                {onOwnSite && (
                  <p className="sv-hint">These go into the website you already have. No website yet? <button type="button" onClick={() => setChoice((c) => chooseStart(c, "fullstack"))}>Add the full-stack package</button></p>
                )}
                {choice.start === "fullstack" && !choice.features.length && <p className="sv-hint">One additional service is included. <button type="button" onClick={() => goTo("prices")}>Choose yours</button></p>}
              </>
            )
          ) : step === 1 ? (
            <>
              <h3 tabIndex={-1}>When can we talk?</h3>
              <Days day={day} onDay={(d) => { setDay(d); setNeed(""); }} />
              <div className="sv-times" role="group" aria-label="Time of the day">
                {TIMES.map((t) => <button key={t} type="button" className="sv-line" aria-pressed={t === time} onClick={() => { setTime(t); setNeed(""); }}>{t}</button>)}
              </div>
            </>
          ) : null}
          {/* it stays when a visitor steps back, so nothing they wrote is lost */}
          {!sent && (
            <form id="book-form" className="sv-form" hidden={step !== 2} onSubmit={onSubmit}>
              <h3 tabIndex={-1}>Your details</h3>
              <label className="field">Name<input name="name" required autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label className="field">Email<input name="email" type="email" required autoComplete="email" maxLength={200} /></label>
              <label className="field">Phone (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
              <label className="field sv-wide">{asksMore ? "What do you need?" : "Anything I should know? (optional)"}
                <textarea name="message" rows={3} maxLength={5000} required={asksMore} />
              </label>
              <input type="checkbox" name="botcheck" className="sr-only" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            </form>
          )}
        </div>

        {!sent && (
          <div className="sv-bar">
            {step > 0 && <button type="button" className="sv-line" onClick={() => move(step - 1)}><ArrowLeft size={18} aria-hidden="true" /> Back</button>}
            <p role="status" data-error={status.kind === "error" || undefined}>{need || status.text}</p>
            {step < 2
              ? <button key="next" type="button" className="btn-accent" onClick={forward}>Continue <ArrowRight size={18} aria-hidden="true" /></button>
              : <button key="send" type="submit" form="book-form" className="btn-accent btn-clay" disabled={status.kind === "sending"}>{status.kind === "sending" ? "Sending…" : "Send booking"}</button>}
          </div>
        )}
      </div>

      <aside className="sv-card sheet" aria-label="Your booking">
        <h3>Your booking</h3>
        <dl>
          <div><dt>Day</dt><dd>{day ? longDay(day) : ""}</dd></div>
          <div><dt>Time</dt><dd>{time}</dd></div>
          <div><dt>Name</dt><dd>{name}</dd></div>
          <div className="sv-card-jobs">
            <dt>Services</dt>
            <dd>{unsure ? "Not sure yet" : <ul>{sum.lines.map((l) => <li key={l.id}><span>{l.name}</span><span>{l.free ? "Included" : l.price === null ? "Ask" : eur(l.price)}</span></li>)}</ul>}</dd>
          </div>
        </dl>
        <div className="ink sv-sum">
          <p className="sv-total" aria-live="polite"><span>Price</span><b>{price}</b></p>
          {sum.fee > 0 && <p className="sv-fee"><span>Fee</span><b>{eur(sum.fee)} / month</b></p>}
        </div>
        <p className="sv-note">Nothing to pay now. I confirm the price before we start.</p>
      </aside>
    </div>
  );
}

/** A month of days to choose from: weekdays, from tomorrow on. */
function Days({ day, onDay }: { day: Date | null; onDay: (d: Date) => void }) {
  const [ahead, setAhead] = useState(0);
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + ahead, 1);
  const blanks = (first.getDay() + 6) % 7;
  const total = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return (
    <div className="sv-days">
      <div className="sv-month">
        <b aria-live="polite">{first.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b>
        <button type="button" aria-label="Previous month" disabled={!ahead} onClick={() => setAhead(ahead - 1)}><ChevronLeft size={20} aria-hidden="true" /></button>
        <button type="button" aria-label="Next month" disabled={ahead >= MONTHS_AHEAD} onClick={() => setAhead(ahead + 1)}><ChevronRight size={20} aria-hidden="true" /></button>
      </div>
      <div className="sv-grid">
        {WEEKDAYS.map((w) => <i key={w} aria-hidden="true">{w}</i>)}
        {Array.from({ length: total }, (_, i) => {
          const d = new Date(first.getFullYear(), first.getMonth(), i + 1);
          const off = d <= now || d.getDay() % 6 === 0;
          return (
            <button key={i} type="button" style={i ? undefined : { gridColumnStart: blanks + 1 }} disabled={off} aria-pressed={d.getTime() === day?.getTime()} aria-label={longDay(d)} onClick={() => onDay(d)}>{i + 1}</button>
          );
        })}
      </div>
    </div>
  );
}
