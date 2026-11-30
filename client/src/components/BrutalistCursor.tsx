import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function BrutalistCursor() {
  const coreRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const [cursorText, setCursorText] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isTouch =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window && window.innerWidth < 1024);

    if (isTouch) {
      setEnabled(false);
      return;
    }

    setEnabled(true);

    const ctx = gsap.context(() => {
      const core = coreRef.current;
      const follower = followerRef.current;
      if (!core || !follower) return;

      gsap.set([core, follower], { xPercent: -50, yPercent: -50, opacity: 0 });

      const coreX = gsap.quickTo(core, 'x', { duration: 0.08, ease: 'power3.out' });
      const coreY = gsap.quickTo(core, 'y', { duration: 0.08, ease: 'power3.out' });
      const followX = gsap.quickTo(follower, 'x', { duration: 0.24, ease: 'power3.out' });
      const followY = gsap.quickTo(follower, 'y', { duration: 0.24, ease: 'power3.out' });

      const onMove = (e: MouseEvent) => {
        gsap.set([core, follower], { opacity: 1 });
        coreX(e.clientX);
        coreY(e.clientY);
        followX(e.clientX);
        followY(e.clientY);

        const target = e.target as HTMLElement | null;
        const interactive = target?.closest('[data-cursor]') as HTMLElement | null;
        if (interactive) {
          const label = interactive.getAttribute('data-cursor');
          setCursorText(label || null);
        } else {
          setCursorText(null);
        }
      };

      const onLeave = () => {
        gsap.set([core, follower], { opacity: 0 });
        setCursorText(null);
      };

      window.addEventListener('mousemove', onMove);
      document.addEventListener('mouseleave', onLeave);

      return () => {
        window.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseleave', onLeave);
      };
    });

    return () => ctx.revert();
  }, []);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] hidden lg:block" aria-hidden="true">
      {/* 32x32 #ffe17c outlined square follower or morphed black pill badge */}
      <div
        ref={followerRef}
        className={
          cursorText
            ? 'fixed top-0 left-0 bg-black text-nb-yellow border-2 border-black rounded-xl px-3 py-1.5 font-body text-xs font-bold uppercase tracking-wider whitespace-nowrap nb-shadow-sm transition-colors duration-150'
            : 'fixed top-0 left-0 w-8 h-8 bg-nb-yellow/40 border-2 border-black transition-all duration-150'
        }
      >
        {cursorText || null}
      </div>

      {/* 8x8 solid black square core */}
      {!cursorText && (
        <div
          ref={coreRef}
          className="fixed top-0 left-0 w-2 h-2 bg-black"
        />
      )}
    </div>
  );
}
