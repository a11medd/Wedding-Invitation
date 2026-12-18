import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { EVENT, LINKS, MUSIC, whatsappUrl } from '../config';
import { useCountdown } from '../hooks/useCountdown';
import type { MusicStatus } from '../hooks/useMusic';
import { useLang } from '../i18n';
import { mulberry32 } from '../lib/shapes';
import { ClockIcon, DiamondMark, FleuronRow, GuidelineGlyph, NoteIcon, PinIcon, WhatsAppIcon, InstagramIcon } from './Ornaments';
import { Reveal } from './Reveal';
import { RsvpSeal } from './WaxSeal';
import { TornDivider } from './TornDivider';

/* ───────────────────────── Backdrop ───────────────────────── */

export function Backdrop() {
  const dust = useMemo(() => {
    const r = mulberry32(2027);
    return Array.from({ length: 22 }, () => ({
      left: r() * 100,
      size: 1.2 + r() * 2.4,
      dur: 16 + r() * 18,
      delay: -r() * 34,
      drift: (r() - 0.5) * 90,
      o: 0.25 + r() * 0.6,
    }));
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop__texture" />
      <div className="backdrop__spot" />
      <div className="backdrop__vignette" />
      <div className="dust">
        {dust.map((p, i) => (
          <span
            key={i}
            style={
              {
                left: `${p.left}%`,
                width: p.size,
                height: p.size,
                animationDuration: `${p.dur}s`,
                animationDelay: `${p.delay}s`,
                '--drift': `${p.drift}px`,
                '--o': p.o,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Shared heading ───────────────────────── */

function SectionHeading({ kicker, title, subtitle, ornament }: { kicker?: string; title: string; subtitle?: string; ornament?: ReactNode }) {
  return (
    <Reveal>
      {kicker && <p className="section-kicker">{kicker}</p>}
      <h2 className="section-title">
        <span className="foil-light">
          {title.split('&').map((part, i) => (
            <span key={i}>
              {i > 0 && <span className="amp-g">&amp;</span>}
              {part}
            </span>
          ))}
        </span>
      </h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
      {ornament}
    </Reveal>
  );
}

/* ───────────────────────── The Big Day · Countdown ───────────────────────── */

export function Countdown() {
  const { t, num } = useLang();
  const c = t.countdown;
  const { days, hours, minutes, seconds, done } = useCountdown(EVENT.dateISO);
  const values = [days, hours, minutes, seconds];

  return (
    <section className="section lang-fade" aria-label={c.aria}>
      <TornDivider variant={1} />
      <SectionHeading kicker={c.kicker} title={c.title} subtitle={c.subtitle} />

      <Reveal delay={120}>
        <div className="countdown-stage">
          {done ? (
            <p className="countdown-done">{c.done}</p>
          ) : (
            <div className="countdown-editorial" role="timer" aria-live="off">
              {values.map((value, i) => (
                <div key={i} className="countdown-group">
                  {i > 0 && <span className="countdown-dot" aria-hidden="true">·</span>}
                  <div className="countdown-col">
                    <span className="countdown-num">
                      {num(String(value).padStart(2, '0'))}
                    </span>
                    <span className="countdown-label">{c.units[i]}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Reveal>

      <Reveal delay={200}>
        <FleuronRow center="heart" className="fleuron-row" />
      </Reveal>
    </section>
  );
}

/* ───────────────────────── Save The Date · Calendar ───────────────────────── */

function downloadWeddingIcs(summary: string, locationName: string) {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ahmed & Aya//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:ahmed-aya-wedding-20270127@invitation',
    'DTSTAMP:20261218T000000Z',
    'DTSTART:20270127T180000Z',
    'DTEND:20270127T220000Z',
    `SUMMARY:${summary}`,
    `LOCATION:${locationName} (${LINKS.maps})`,
    `DESCRIPTION:Wedding celebration at ${locationName}. Map: ${LINKS.maps}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:-P1D',
    `DESCRIPTION:${summary} — Tomorrow at 8:00 PM`,
    'END:VALARM',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:-PT2H',
    `DESCRIPTION:${summary} — Doors open in 2 hours`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Ahmed-and-Aya-Wedding.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SaveTheDate() {
  const { t, num } = useLang();
  const c = t.calendar;
  const { year, monthIndex, day } = EVENT.calendar;
  const cells = useMemo(() => {
    const first = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
    const count = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    return [...Array<null>(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  }, [year, monthIndex]);

  const onAddToCalendar = () => {
    downloadWeddingIcs(`${t.hero.groom} & ${t.hero.bride} — ${t.invite.title}`, t.venue.name);
  };

  return (
    <section className="section lang-fade" aria-label={c.aria}>
      <TornDivider variant={2} />
      <SectionHeading title={c.title} ornament={<FleuronRow center="star" className="fleuron-row fleuron-row--tight" />} />

      <Reveal delay={120}>
        <div className="glass-panel calendar">
          <div className="calendar-head">
            <span className="calendar-month">{c.monthYear}</span>
          </div>
          <div className="calendar-grid" role="grid" aria-label={c.monthYear}>
            {c.weekdays.map((d) => (
              <span key={d} className="calendar-wd" role="columnheader">
                {d}
              </span>
            ))}
            {cells.map((n, i) =>
              n === null ? (
                <span key={`b${i}`} className="calendar-day is-blank" aria-hidden="true" />
              ) : (
                <span key={n} role="gridcell" className={`calendar-day${n === day ? ' is-wedding' : ''}`} aria-label={n === day ? c.weddingDay : undefined}>
                  {n === day && (
                    <svg className="calendar-heart" viewBox="0 0 40 40" aria-hidden="true">
                      <path d="M20 34S5 25.2 5 15.2A7.6 7.6 0 0 1 20 11.4 7.6 7.6 0 0 1 35 15.2C35 25.2 20 34 20 34Z" />
                    </svg>
                  )}
                  <span className="calendar-num">{num(n)}</span>
                </span>
              ),
            )}
          </div>
          <p className="calendar-caption">{c.caption}</p>
          <button type="button" className="calendar-btn" onClick={onAddToCalendar}>
            <svg className="calendar-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
              <path d="M16 2.5v4M8 2.5v4M3 9.5h18M12 13v4M10 15h4" />
            </svg>
            <span>{c.addToCalendar}</span>
          </button>
        </div>
      </Reveal>

      <Reveal delay={180}>
        <FleuronRow center="heart" className="fleuron-row" />
      </Reveal>
    </section>
  );
}

/* ───────────────────────── Schedule ───────────────────────── */

export function Schedule() {
  const { t } = useLang();
  const s = t.schedule;
  return (
    <section className="section lang-fade" aria-label={s.aria}>
      <TornDivider variant={3} />
      <SectionHeading kicker={s.kicker} title={s.title} />

      <div className="timeline">
        {s.items.map((item, i) => (
          <Reveal key={i} delay={120 + i * 90}>
            <div className="timeline-item">
              <DiamondMark className="timeline-mark" />
              <p className="timeline-time">
                <span className="foil-light">{item.time}</span>
                <small>{item.meridiem}</small>
              </p>
              <p className="timeline-title">{item.title}</p>
              <p className="timeline-note">{item.note}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── Venue ───────────────────────── */

export function Venue() {
  const { t } = useLang();
  const v = t.venue;
  return (
    <section className="section lang-fade" aria-label={v.aria}>
      <TornDivider variant={1} />
      <SectionHeading kicker={v.kicker} title={v.title} />

      <Reveal delay={120}>
        <div className="venue-arch">
          <div className="venue-arch__inner">
            <span className="venue-medallion" aria-hidden="true">
              <PinIcon className="venue-medallion__icon" />
            </span>
            <p className="venue-name">
              <span className="foil-light">{v.name}</span>
            </p>
            <FleuronRow center="star" className="venue-fleuron" />
            <p className="venue-meta">{v.date}</p>
            <p className="venue-meta venue-meta--time">
              <ClockIcon className="venue-meta__icon" />
              {v.time}
            </p>

            <a className="btn-foil venue-btn" href={LINKS.maps} target="_blank" rel="noopener noreferrer">
              <span className="btn-foil__inner">
                <PinIcon className="btn-foil__icon" />
                <span className="btn-foil__label">{v.button}</span>
              </span>
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────────────────── Good to Know ───────────────────────── */

const GUIDELINE_ICONS = ['gown', 'invitation', 'adults'] as const;

export function Guidelines() {
  const { t } = useLang();
  const g = t.guidelines;
  return (
    <section className="section lang-fade" aria-label={g.aria}>
      <TornDivider variant={2} />
      <SectionHeading kicker={g.kicker} title={g.title} subtitle={g.subtitle} />

      <div className="guidelines">
        {g.items.map((item, i) => (
          <Reveal key={i} delay={90 + i * 70}>
            <article className="glass-panel guideline">
              <span className="guideline-medallion" aria-hidden="true">
                <GuidelineGlyph name={GUIDELINE_ICONS[i] ?? 'invitation'} className="guideline-icon" />
              </span>
              <h3 className="guideline-title">{item.title}</h3>
              <p className="guideline-text">{item.text}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── With Love & Gratitude ───────────────────────── */

export function Gratitude() {
  const { t } = useLang();
  const g = t.gratitude;
  return (
    <section className="section gratitude lang-fade" aria-label={g.aria}>
      <TornDivider variant={3} />
      <SectionHeading title={g.title} />
      <Reveal delay={100}>
        <div className="glass-panel gratitude-card">
          <p className="gratitude-text">{g.text}</p>
          <FleuronRow center="heart" className="fleuron-row fleuron-row--tight" />
        </div>
      </Reveal>

      <Reveal delay={180}>
        <div className="rsvp-seal-wrap">
          <RsvpSeal className="rsvp-seal-btn" href={whatsappUrl(g.whatsappMessage)}>
            <span className="rsvp-seal-label">{g.rsvp}</span>
          </RsvpSeal>
          <p className="rsvp-note">{g.rsvpNote}</p>
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────────────────── Footer — unified luxury dark green footer ───────────────────────── */

export function Footer() {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);

  const onShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: t.docTitle,
          text: `${t.hero.groom} & ${t.hero.bride} — ${t.footer.date}`,
          url: shareUrl,
        });
        return;
      } catch {
        /* user cancelled or share unavailable — fall back to clipboard */
      }
    }
    try {
      await navigator.clipboard?.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <>
      {/* Torn Paper Transition to Green Footer */}
      <div className="relative w-full overflow-hidden leading-none z-10 -mb-[1px]">
        <svg 
          className="relative block w-full h-10 md:h-14 text-[#2D3A2E] filter drop-shadow-[0_-3px_5px_rgba(0,0,0,0.04)]" 
          viewBox="0 0 1200 120" 
          preserveAspectRatio="none"
        >
          <path 
            d="M0,0 C45,18 90,8 140,22 C195,38 240,15 290,28 C345,42 390,20 445,35 C500,50 545,25 600,32 C655,39 700,18 755,28 C810,38 855,14 910,25 C965,36 1010,18 1065,24 C1120,30 1165,10 1200,18 L1200,120 L0,120 Z" 
            fill="currentColor"
          />
        </svg>
      </div>

      <footer className="footer-luxury bg-[#2D3A2E] text-white pt-10 pb-8 px-4 text-center relative z-10 lang-fade">
        <Reveal>
          <div className="max-w-[420px] mx-auto">
            {/* Monogram / Couple Names */}
            <p className="footer-couple-names text-2xl sm:text-3xl font-serif text-white tracking-widest mb-2 font-medium">
              <span>{t.hero.groom}</span>
              <i className="mx-2 font-normal italic opacity-90">{t.hero.amp}</i>
              <span>{t.hero.bride}</span>
            </p>

            {/* Date & Venue */}
            <p className="footer-meta text-xs uppercase tracking-[0.2em] text-white/90 mb-5 font-medium">
              {t.footer.date} · {t.venue.name}
            </p>

            {/* Share Invitation */}
            <button type="button" className="footer-share-btn" onClick={onShare}>
              <svg className="footer-share-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {copied ? (
                  <path d="M5 13l4 4L19 7" />
                ) : (
                  <>
                    <circle cx="18" cy="5" r="2.5" />
                    <circle cx="6" cy="12" r="2.5" />
                    <circle cx="18" cy="19" r="2.5" />
                    <path d="M8.3 13.3l7.4 4.4M15.7 6.3l-7.4 4.4" />
                  </>
                )}
              </svg>
              <span>{copied ? t.footer.copied : t.footer.share}</span>
            </button>

            {/* Delicate Divider Line */}
            <div className="w-20 h-[1px] bg-white/20 mx-auto mb-6" />

            {/* Credits (CRITICAL - DO NOT CHANGE) */}
            <p className="footer-credits text-xs text-white/80 mb-4 flex items-center justify-center gap-1">
              <span>{t.footer.credits}</span>
              <span className="text-white/90" aria-hidden="true">&#x2665;&#xFE0E;</span>
            </p>

            {/* Social Icons */}
            <div className="flex justify-center items-center gap-4">
              <a 
                href="https://www.instagram.com/a11med.osama?stkn=ZXA5anF3cTI4c3Bl&utm_source=qr" 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label="Instagram"
                className="w-9 h-9 rounded-full border border-white/25 flex items-center justify-center text-white/90 hover:bg-white/10 hover:text-white hover:border-white transition-transform duration-200 hover:-translate-y-0.5 active:scale-90 active:duration-75 touch-manipulation"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a 
                href="https://wa.me/201099561048" 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label="WhatsApp"
                className="w-9 h-9 rounded-full border border-white/25 flex items-center justify-center text-white/90 hover:bg-white/10 hover:text-white hover:border-white transition-transform duration-200 hover:-translate-y-0.5 active:scale-90 active:duration-75 touch-manipulation"
              >
                <WhatsAppIcon className="w-4 h-4" />
              </a>
            </div>
          </div>
        </Reveal>
      </footer>
    </>
  );
}

/* ───────────────────────── Language toggle ───────────────────────── */

export function LangToggle({ visible = true }: { visible?: boolean }) {
  if (!visible) return null;
  const { t, lang, toggle } = useLang();
  const target = lang === 'en' ? 'ar' : 'en';
  return (
    <button type="button" className={`lang-btn${visible ? ' is-visible' : ''}`} onClick={toggle} aria-label={t.toggle.aria} lang={target}>
      <svg className="lang-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8.8" />
        <path d="M3.4 12h17.2M12 3.2c2.4 2.4 3.6 5.4 3.6 8.8s-1.2 6.4-3.6 8.8M12 3.2C9.6 5.6 8.4 8.6 8.4 12s1.2 6.4 3.6 8.8" />
      </svg>
      <span className="lang-btn__label">{t.toggle.label}</span>
    </button>
  );
}

/* ───────────────────────── Music toggle ───────────────────────── */

export function MusicToggle({ status, visible, onToggle }: { status: MusicStatus; visible: boolean; onToggle: () => void }) {
  if (!visible) return null;
  const { t } = useLang();
  const playing = status === 'playing';
  const [toast, setToast] = useState(false);
  const shown = useRef(false);

  useEffect(() => {
    if (!playing) {
      setToast(false);
      return;
    }
    if (shown.current) return;
    shown.current = true;
    setToast(true);
    const timer = window.setTimeout(() => setToast(false), 3200);
    return () => window.clearTimeout(timer);
  }, [playing]);

  return (
    <div className={`music${visible ? ' is-visible' : ''}`}>
      {toast && (
        <span
          className="music-toast is-shown"
          role="status"
          lang="en"
          onClick={() => setToast(false)}
        >
          <NoteIcon className="music-toast__icon" />
          <span>
            {MUSIC.title} <em>— {MUSIC.artist}</em>
          </span>
        </span>
      )}
      <button
        type="button"
        className={`music-btn${playing ? ' is-playing' : ''}`}
        onClick={onToggle}
        aria-label={playing ? t.music.mute : t.music.play}
        aria-pressed={playing}
      >
        <span className="eq" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <svg className="music-slash" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 19 19 5" />
        </svg>
      </button>
    </div>
  );
}
