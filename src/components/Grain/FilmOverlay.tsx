import React from 'react';

export const FilmOverlay: React.FC = () => {
  return (
    <>
      <div
        className="fixed inset-0 w-screen h-screen pointer-events-none z-[9999] opacity-[0.03] bg-[url('/textures/grain.svg')] [transform:translateZ(0)] motion-reduce:opacity-[0.02]"
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 w-screen h-screen pointer-events-none z-[9998] opacity-[0.14] bg-[url('/textures/film-scratches.svg')] bg-repeat [transform:translateZ(0)] motion-reduce:opacity-[0.02]"
        aria-hidden="true"
      />
    </>
  );
};
