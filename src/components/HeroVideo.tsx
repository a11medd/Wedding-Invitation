import { useEffect, useRef, useState } from 'react';
import { HERO_VIDEO } from '../config';
import portrait from '../assets/couple-portrait.webp';

/**
 * Hero media behind the couple's names.
 *  • Default: couple portrait photograph.
 *  • If HERO_VIDEO.url is set: plays that muted looping film instead.
 */
export function HeroVideo({ preview = false }: { preview?: boolean }) {
  if (HERO_VIDEO.url && !preview) return <CustomFilm url={HERO_VIDEO.url} />;
  return (
    <div className="hero-cine" aria-hidden="true">
      <img className="hero-media hero-cine__img" src={portrait} alt="" draggable={false} />
    </div>
  );
}

function CustomFilm({ url }: { url: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    const tryPlay = () => v.play().catch(() => undefined);
    tryPlay();
    const onTouch = () => tryPlay();
    window.addEventListener('touchstart', onTouch, { passive: true });
    return () => window.removeEventListener('touchstart', onTouch);
  }, []);

  return (
    <>
      <img className="hero-media" src={portrait} alt="" draggable={false} />
      <video
        ref={ref}
        className={`hero-media hero-media--video${playing ? ' is-playing' : ''}`}
        src={url}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setPlaying(true)}
      />
    </>
  );
}
