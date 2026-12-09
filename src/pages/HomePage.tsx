import React, { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { HeroScene } from '../scenes/HeroScene/HeroScene';
import { MacrosScene } from '../scenes/MacrosScene/MacrosScene';
import { AdaptiveTdeeScene } from '../scenes/AdaptiveTdeeScene/AdaptiveTdeeScene';
import { HomeFoodScene } from '../scenes/HomeFoodScene/HomeFoodScene';
import { AdaptiveTargetScene } from '../scenes/AdaptiveTargetScene/AdaptiveTargetScene';
import { TrainingFloorScene } from '../scenes/TrainingFloorScene/TrainingFloorScene';
import { BarcodeScannerScene } from '../scenes/BarcodeScannerScene/BarcodeScannerScene';
import { JoinScene } from '../scenes/JoinScene/JoinScene';
import { PosterStack, type PosterItem } from '../components/PosterStack/PosterStack';
import { POSTER_COLORS } from '../config/tokens';
import { getLenis } from '../hooks/useLenis';
import Seo from '../components/Seo';

export const HomePage: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    const pathTarget = location.pathname.replace(/^\//, '').toLowerCase();
    const hashTarget = location.hash.replace(/^#/, '').toLowerCase();

    if (['training', 'scanner', 'join'].includes(pathTarget)) {
      window.history.replaceState(null, '', `/#${pathTarget}`);
    }

    const scrollTarget = ['training', 'scanner', 'join'].includes(pathTarget)
      ? pathTarget
      : ['features', 'adaptive-tdee', 'training', 'scanner', 'join'].includes(hashTarget)
        ? hashTarget
        : null;

    if (scrollTarget) {
      const el = document.getElementById(scrollTarget);
      if (el) {
        const timer = setTimeout(() => {
          const lenis = getLenis();
          if (lenis) {
            lenis.scrollTo(el, { offset: 0 });
          } else {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 50);
        return () => clearTimeout(timer);
      }
    }
  }, [location.pathname, location.hash]);

  const posters: PosterItem[] = useMemo(
    () => [
      {
        id: 'hero',
        component: <HeroScene />,
        color: POSTER_COLORS.warmCream
      },
      {
        id: 'features',
        component: <MacrosScene />,
        color: POSTER_COLORS.warmCream
      },
      {
        id: 'adaptive-tdee',
        component: <AdaptiveTdeeScene />,
        color: POSTER_COLORS.warmCream
      },
      {
        id: 'home-food',
        component: <HomeFoodScene />,
        color: POSTER_COLORS.warmCream
      },
      {
        id: 'adaptive',
        component: <AdaptiveTargetScene />,
        color: POSTER_COLORS.warmCream
      },
      {
        id: 'training',
        component: <TrainingFloorScene />,
        color: POSTER_COLORS.warmCream
      },
      {
        id: 'scanner',
        component: <BarcodeScannerScene />,
        color: POSTER_COLORS.warmCream
      },
      {
        id: 'join',
        component: <JoinScene />,
        color: POSTER_COLORS.warmCream
      }
    ],
    []
  );

  return (
    <main>
      <Seo
        title="Maxiii: Calorie & Macro Tracker for Serious Lifters"
        description="Count what you actually eat. Maxiii tracks calories and macros accurately, even in home-cooked meals, with adaptive daily targets. Join the waitlist."
        path="/"
      />
      <PosterStack posters={posters} />
    </main>
  );
};
