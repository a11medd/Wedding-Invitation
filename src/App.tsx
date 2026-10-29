import { useCallback, useEffect, useRef, useState } from 'react';
import { EnvelopeScene, type Stage } from './components/Envelope';
import { InvitationCard } from './components/InvitationCard';
import { Backdrop, Countdown, Footer, Gratitude, Guidelines, LangToggle, MusicToggle, SaveTheDate, Schedule, Venue } from './components/Sections';
import { useLang } from './i18n';
import { useMusic } from './hooks/useMusic';
import { computeGeo, readViewport } from './lib/geometry';

export type Stage = 'sealed' | 'opening' | 'reveal' | 'done';

/** Unboxing choreography: original relaxed, majestic timing */
const NEXT: Partial<Record<Stage, Stage>> = { opening: 'reveal', reveal: 'done' };
const DURATION: Partial<Record<Stage, number>> = { opening: 4000, reveal: 1200 };

export default function App() {
  const isDirectOpen = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('open') === 'true';
  const [stage, setStage] = useState<Stage>(() => (isDirectOpen ? 'done' : 'sealed'));
  const [ready, setReady] = useState(() => isDirectOpen);
  const [geo, setGeo] = useState(() => computeGeo(readViewport()));
  const music = useMusic();
  const { t } = useLang();
  const pageCardRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef(stage);
  stageRef.current = stage;

  // Fade the envelope in once the luxury typefaces are ready (with a safety timeout).
  useEffect(() => {
    let alive = true;
    const reveal = () => {
      if (alive) setReady(true);
    };
    const timer = window.setTimeout(reveal, 400);
    document.fonts?.ready.then(() => window.setTimeout(reveal, 100)).catch(reveal);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, []);

  // Keep geometry responsive (but never mid-animation).
  useEffect(() => {
    const onResize = () => {
      if (stageRef.current === 'sealed' || stageRef.current === 'done') setGeo(computeGeo(readViewport()));
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  // Advance through the stages.
  useEffect(() => {
    const next = NEXT[stage];
    if (!next) return;
    const ms = DURATION[stage] ?? 1000;
    const timer = window.setTimeout(() => setStage(next), ms);
    return () => window.clearTimeout(timer);
  }, [stage]);

  // Lock scrolling until the invitation is fully revealed.
  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', stage !== 'done');
    if (stage === 'rising') window.scrollTo(0, 0);
    if (stage === 'done') setGeo(computeGeo(readViewport()));
  }, [stage]);

  const open = useCallback(() => {
    if (stageRef.current !== 'sealed') return;
    music.start(); // inside the user gesture → allowed to play with sound
    setStage('opening');
    try {
      navigator.vibrate?.(14);
    } catch {
      /* haptics are optional */
    }
  }, [music]);

  const pageVisible = stage === 'handoff' || stage === 'settle' || stage === 'done';

  return (
    <>
      <Backdrop />

      <main className={`page${pageVisible ? ' is-visible' : ''}`} aria-hidden={!pageVisible}>
        <div ref={pageCardRef} className="hero-page-wrapper">
          <InvitationCard preview={false} />
        </div>

        <Countdown />
        <SaveTheDate />
        <Schedule />
        <Venue />
        <Guidelines />
        <Gratitude />
        <Footer />
      </main>

      {stage !== 'done' && <EnvelopeScene stage={stage} geo={geo} ready={ready} onOpen={open} targetRef={pageCardRef} />}

      <div className={`top-controls${stage !== 'sealed' ? ' is-visible' : ''}`}>
        <MusicToggle status={music.status} visible={stage !== 'sealed'} onToggle={music.toggle} />
        <LangToggle visible={stage !== 'sealed'} />
      </div>
    </>
  );
}
