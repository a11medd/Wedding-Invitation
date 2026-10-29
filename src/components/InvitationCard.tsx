import { VERSE, VERSE_REF } from '../config';
import { useLang } from '../i18n';
import { HeroVideo } from './HeroVideo';
import { CornerFlourish, Divider } from './Ornaments';

/**
 * Invitation Card:
 * • preview = true (Inside envelope unboxing): sleek card with edge-to-edge bleed photo (frameless).
 * • preview = false (On the page): Full-screen frameless hero with smooth gradient fading
 *   seamlessly into the invitation text and details, preserving original typography and palette.
 */
export function InvitationCard({ preview = false }: { preview?: boolean }) {
  const { t, dir } = useLang();

  if (preview) {
    return (
      <article className="card-gilt is-preview" dir={dir}>
        <div className="card-silk">
          <div className="card-panel">
            <span className="card-rule card-rule--outer" aria-hidden="true" />
            <span className="card-rule card-rule--inner" aria-hidden="true" />
            <CornerFlourish className="corner corner--tl" />
            <CornerFlourish className="corner corner--tr" />
            <CornerFlourish className="corner corner--bl" />
            <CornerFlourish className="corner corner--br" />

            <div className="card-content">
              {/* ── Frameless Edge-to-Edge Photo ── */}
              <div className="preview-hero-bleed">
                <HeroVideo preview={true} />
                <div className="preview-hero-gradient" />
                <div className="preview-hero-text lang-fade">
                  <p className="hero-kicker">{t.hero.kicker}</p>
                  <div className="hero-names hero-names--inline" aria-label={t.hero.namesAria}>
                    <span className="hero-name">{t.hero.groom}</span>
                    <span className="hero-amp" aria-hidden="true">
                      {t.hero.amp}
                    </span>
                    <span className="hero-name">{t.hero.bride}</span>
                  </div>
                </div>
              </div>

              {/* ── Quranic verse ── */}
              <p className="verse" lang="ar" dir="rtl">
                <span>{VERSE}</span>
              </p>
              <p className="verse-ref" lang="ar" dir="rtl" aria-label={VERSE_REF}>
                {VERSE_REF.split('·').map((part, i) => (
                  <span key={i} className="verse-ref__part">
                    {i > 0 && <span className="verse-ref__sep" aria-hidden="true" />}
                    {part.trim()}
                  </span>
                ))}
              </p>

              <Divider className="card-divider" />

              {/* ── Wedding Invitation ── */}
              <div className="lang-fade">
                <h2 className="invite-title foil-ink">{t.invite.title}</h2>
                <p className="invite-salutation">{t.invite.salutation}</p>
                <p className="phrasing">{t.invite.message}</p>
              </div>

              <Divider className="card-divider card-divider--end" />
              <p className="card-monogram" aria-hidden="true" dir="ltr">
                <span>A</span>
                <i>&amp;</i>
                <span>A</span>
              </p>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="invitation-main" dir={dir}>
      {/* ── Fullscreen Frameless Hero ── */}
      <section className="hero-fullscreen">
        <div className="hero-fullscreen__media">
          <HeroVideo preview={false} />
        </div>

        <div className="hero-gradient-top" />
        <div className="hero-gradient-bottom" />

        <div className="hero-fullscreen__content lang-fade">
          <p className="hero-kicker">{t.hero.kicker}</p>
          <h1 className="hero-names hero-names--inline" aria-label={t.hero.namesAria}>
            <span className="hero-name">{t.hero.groom}</span>
            <span className="hero-amp" aria-hidden="true">
              {t.hero.amp}
            </span>
            <span className="hero-name">{t.hero.bride}</span>
          </h1>
        </div>
      </section>

      {/* ── Seamless Invitation Content ── */}
      <section className="invitation-intro">
        <div className="invitation-intro__container">
          {/* ── Bismillah ── */}
          <p className="verse-bismillah" lang="ar" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>

          {/* ── Quranic verse ── */}
          <p className="verse" lang="ar" dir="rtl">
            <span>{VERSE}</span>
          </p>
          <p className="verse-ref" lang="ar" dir="rtl" aria-label={VERSE_REF}>
            {VERSE_REF.split('·').map((part, i) => (
              <span key={i} className="verse-ref__part">
                {i > 0 && <span className="verse-ref__sep" aria-hidden="true" />}
                {part.trim()}
              </span>
            ))}
          </p>

          <Divider className="card-divider" />

          {/* ── Wedding Invitation ── */}
          <div className="lang-fade">
            <h2 className="invite-title foil-ink">{t.invite.title}</h2>
            <p className="invite-salutation">{t.invite.salutation}</p>
            <p className="phrasing">{t.invite.message}</p>
          </div>

          <Divider className="card-divider card-divider--end" />
          <p className="card-monogram" aria-hidden="true" dir="ltr">
            <span>A</span>
            <i>&amp;</i>
            <span>A</span>
          </p>
        </div>
      </section>
    </div>
  );
}
