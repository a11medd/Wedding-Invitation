import { useRef, type CSSProperties, type KeyboardEvent, type RefObject } from 'react';
import type { Geo } from '../lib/geometry';
import { useLang } from '../i18n';
import { Flourish } from './Ornaments';
import { WaxSeal } from './WaxSeal';
import envelopeBack from '../assets/envelope-back.webp';
import leftFlapImg from '../assets/envelope-left-flap.webp';
import rightFlapImg from '../assets/envelope-right-flap.webp';

export type Stage = 'sealed' | 'opening' | 'reveal' | 'done';

interface SceneProps {
  stage: Stage;
  geo: Geo;
  ready: boolean;
  onOpen: () => void;
  targetRef?: RefObject<HTMLDivElement | null>;
}

export function EnvelopeScene({ stage, geo, ready, onOpen }: SceneProps) {
  const { t, lang } = useLang();
  const envRef = useRef<HTMLDivElement>(null);
  const { W, H, seal, sealTop, ctaTop, drop } = geo;

  const vars = {
    '--w': `${W}px`,
    '--h': `${H}px`,
    '--seal': `${seal}px`,
    '--seal-top': `${sealTop}px`,
    '--cta-top': `${ctaTop}px`,
    '--shift': '0px',
    '--drop': `${drop}px`,
  } as CSSProperties;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen();
    }
  };

  return (
    <div className={`scene stage-${stage}${ready ? ' is-ready' : ''}`} style={vars} dir="ltr">
      <div className="env-float">
        <div className="env-shift">
          <div
            ref={envRef}
            className="envelope"
            role="button"
            tabIndex={stage === 'sealed' ? 0 : -1}
            aria-label={t.openAria}
            onClick={onOpen}
            onKeyDown={onKeyDown}
          >
            {/* Ambient drop shadow */}
            <div className="env-shadow" />

            {/* Envelope Back / Interior Liner */}
            <div className="env-back">
              <img src={envelopeBack} alt="" className="env-back__img" draggable={false} />
            </div>

            {/* "You are cordially invited" announcement */}
            <div className="invited-hero" aria-hidden={stage === 'sealed'} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
              <div className="invited-hero__formal">{t.heroInvite.formal}</div>
              <div className="invited-hero__script">{t.heroInvite.script}</div>
            </div>

            {/* LEFT FLAP */}
            <div className="env-gate-flap env-gate-flap--left" aria-hidden="true">
              <div className="env-gate-flap__face env-gate-flap__face--front">
                <img src={leftFlapImg} alt="" className="env-flap-art" draggable={false} />
              </div>
            </div>

            {/* RIGHT FLAP (with wax seal affixed) */}
            <div className="env-gate-flap env-gate-flap--right" aria-hidden="true">
              <div className="env-gate-flap__face env-gate-flap__face--front">
                <img src={rightFlapImg} alt="" className="env-flap-art" draggable={false} />
              </div>

              {/* Wax seal mounted directly ON the right flap */}
              <div className="flap-seal">
                <span className="seal-halo" />
                <span className="seal-burst" />
                <div className="seal-inner">
                  <WaxSeal />
                </div>
              </div>
            </div>

            {/* Soft light sheen */}
            <div className="env-sheen" aria-hidden="true">
              <span />
            </div>

            {/* CTA Prompt ("اضغط لفتح الدعوة") */}
            <div className="env-cta" aria-hidden="true">
              <span className="env-cta__fade lang-fade">
                <span className="env-cta__text">{t.cta}</span>
              </span>
              <Flourish className="env-cta__flourish" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
