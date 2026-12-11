import React from 'react';
import { MagneticButton } from '../components/Button/MagneticButton';
import Seo from '../components/Seo';
import { PageTitleReveal } from '../components/Motion/TextTransitions';

export const NotFoundPage: React.FC = () => {
  return (
    <main
      className="min-h-svh bg-deep-red text-cream flex flex-col justify-between pt-[calc(90px+env(safe-area-inset-top))] px-10 pb-[calc(48px+env(safe-area-inset-bottom))] box-border overflow-hidden relative"
      aria-label="Page Not Found"
    >
      <Seo
        title="Page Not Found | Maxiii"
        description="Page not found on Maxiii."
        path="/404"
        noindex
      />
      <div className="relative my-auto flex flex-col items-center justify-center text-center z-[5]">
        <div className="font-display text-[clamp(6rem,24vw,22rem)] leading-[0.82] tracking-[-0.04em] uppercase [-webkit-text-stroke:3px_#FBF1DC] text-transparent select-none">
          404
        </div>
        <PageTitleReveal
          text="Page not found."
          className="font-serif italic text-[clamp(2rem,4.5vw,3.8rem)] leading-[1.1] mt-4 mb-3"
          maskClassName="inline-block overflow-hidden align-baseline pl-[0.12em] -ml-[0.12em] pb-[0.26em] -mb-[0.26em] pr-[0.18em] -mr-[0.18em]"
        />
        <p className="font-serif text-[clamp(1rem,1.6vw,1.25rem)] opacity-85 max-w-[480px] mb-8">
          The page you requested does not exist or has moved.
        </p>
        <MagneticButton to="/" variant="outline">
          Return to home
        </MagneticButton>
      </div>

      <footer className="flex justify-between border-t border-[rgba(251,241,220,0.3)] pt-4 font-mono text-[11px] tracking-[0.08em] uppercase z-10">
        <span />
        <span>Maxiii</span>
      </footer>
    </main>
  );
};
