import React, { useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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
import { scrollToSectionById } from '../hooks/useLenis';
import Seo from '../components/Seo';

gsap.registerPlugin(ScrollTrigger);

export const HomePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const hasHandledInitialScrollRef = React.useRef(false);

  useEffect(() => {
    const pathTarget = location.pathname.replace(/\/+$/, '').replace(/^\//, '').toLowerCase();
    const hashTarget = location.hash.replace(/^#/, '').toLowerCase();

    if (['training', 'scanner', 'join'].includes(pathTarget)) {
      navigate(`/#${pathTarget}`, { replace: true });
    }

    const scrollTarget = ['training', 'scanner', 'join'].includes(pathTarget)
      ? pathTarget
      : ['features', 'adaptive-tdee', 'training', 'scanner', 'join'].includes(hashTarget)
        ? hashTarget
        : null;

    if (scrollTarget && !hasHandledInitialScrollRef.current) {
      hasHandledInitialScrollRef.current = true;
      let cancelled = false;
      const raf1 = requestAnimationFrame(() => {
        if (cancelled) return;
        requestAnimationFrame(() => {
          if (cancelled) return;
          scrollToSectionById(scrollTarget, { immediate: true });
          ScrollTrigger.refresh();
        });
      });
      return () => {
        cancelled = true;
        cancelAnimationFrame(raf1);
      };
    }

    hasHandledInitialScrollRef.current = true;
  }, [location.pathname, location.hash, navigate]);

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
        color: POSTER_COLORS.warmCream,
        skipScrollLock: true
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
