interface ScrollDownCueProps {
  hidden: boolean;
  onClick: () => void;
  ariaLabel: string;
}

/**
 * Minimal pure-CSS vertical dash scroll indicator in #2D3A2E.
 * Glides smoothly from bottom to top; renders as a static dash when prefers-reduced-motion is enabled.
 */
export function ScrollDownCue({ hidden, onClick, ariaLabel }: ScrollDownCueProps) {
  return (
    <button
      type="button"
      className={`hero-scroll-cue${hidden ? ' is-hidden' : ''}`}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      <span className="hero-scroll-cue__dash" aria-hidden="true" />
    </button>
  );
}
