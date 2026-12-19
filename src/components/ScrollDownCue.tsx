import { useEffect, useRef, useState } from 'react';
import lottie from 'lottie-web/build/player/lottie_light';
import scrollDownData from '../assets/scroll-down.json';

interface ScrollDownCueProps {
  hidden: boolean;
  onClick: () => void;
  ariaLabel: string;
}

/**
 * Minimal Lottie scroll-down indicator in #2D3A2E.
 * Respects prefers-reduced-motion by rendering a static icon instead of animating.
 */
export function ScrollDownCue({ hidden, onClick, ariaLabel }: ScrollDownCueProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const animRef = useRef<ReturnType<typeof lottie.loadAnimation> | null>(null);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;
    const anim = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: true,
      autoplay: !hidden,
      animationData: scrollDownData,
      rendererSettings: {
        preserveAspectRatio: 'xMidYMid meet',
        progressiveLoad: true,
      },
    });
    anim.setSpeed(0.85);
    animRef.current = anim;
    return () => {
      anim.destroy();
      animRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    const anim = animRef.current;
    if (!anim) return;
    if (hidden) anim.pause();
    else anim.play();
  }, [hidden]);

  return (
    <button
      type="button"
      className={`hero-scroll-cue${hidden ? ' is-hidden' : ''}`}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      {reducedMotion ? (
        <svg
          className="hero-scroll-cue__anim"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#2D3A2E"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      ) : (
        <span ref={containerRef} className="hero-scroll-cue__anim" aria-hidden="true" />
      )}
    </button>
  );
}
