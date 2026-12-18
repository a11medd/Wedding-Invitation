import { useCallback, useEffect, useRef, useState } from 'react';
import { EnvelopeScene, type Stage } from './components/Envelope';
import { InvitationCard } from './components/InvitationCard';
import { Backdrop, Countdown, Footer, Gratitude, Guidelines, LangToggle, MusicToggle, SaveTheDate, Schedule, Venue } from './components/Sections';
import { useMusic } from './hooks/useMusic';
import { computeGeo, readViewport } from './lib/geometry';

/** Unboxing choreography: majestic slow envelope opening, gentle invitation reveal */
const NEXT: Partial<Record<Stage, Stage>> = { opening: 'reveal', reveal: 'done' };
const DURATION: Partial<Record<Stage, number>> = { opening: 3600, reveal: 1400 };

export default function App() {
  const isDirectOpen = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('open') === 'true';
  const [stage, setStage] = useState<Stage>(() => (isDirectOpen ? 'done' : 'sealed'));
  const [ready, setReady] = useState(() => isDirectOpen);
  const [geo, setGeo] = useState(() => computeGeo(readViewport()));
  const music = useMusic();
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

  // Advance through the stages (shortened when reduced motion is preferred).
  useEffect(() => {
    const next = NEXT[stage];
    if (!next) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const ms = reduced ? 180 : (DURATION[stage] ?? 1000);
    const timer = window.setTimeout(() => setStage(next), ms);
    return () => window.clearTimeout(timer);
  }, [stage]);

  // Lock scrolling until the invitation is fully revealed & sync mobile status-bar color.
  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', stage !== 'done');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', stage === 'sealed' ? '#2D3A2E' : '#ffffff');
    if (stage === 'reveal') window.scrollTo(0, 0);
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

  const pageVisible = stage === 'reveal' || stage === 'done';

  return (
    <>
      <Backdrop />

      <main className={`page${pageVisible ? ' is-visible' : ''}`} aria-hidden={!pageVisible}>
        <div ref={pageCardRef} className="hero-page-wrapper">
          <InvitationCard />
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

      <div className={`top-controls${stage === 'reveal' || stage === 'done' ? ' is-visible' : ''}`}>
        <MusicToggle status={music.status} visible={stage === 'reveal' || stage === 'done'} onToggle={music.toggle} />
        <LangToggle visible={stage === 'reveal' || stage === 'done'} />
      </div>
    </>
  );
}
