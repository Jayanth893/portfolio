import { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * CarNavigator — renders via React Portal directly onto document.body
 * so it CANNOT be clipped by any parent overflow:hidden or CSS filter.
 *
 * Flow:
 * 1. Navbar dispatches window event "carNavigate" with { href, sectionLabel }
 * 2. Car drives in from left, stops at center with a label badge
 * 3. Page scrolls to section, car zooms off to the right
 */

const ROAD_BOTTOM = 90; // px from bottom of viewport

// ─── Neon Cyberpunk Car SVG ────────────────────────────────────────────────────
const CarSVG = ({ flipped }) => (
  <svg
    width="180"
    height="86"
    viewBox="0 0 180 86"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{
      transform: flipped ? 'scaleX(-1)' : 'scaleX(1)',
      transition: 'transform 0.15s',
      display: 'block',
    }}
  >
    {/* Ground glow */}
    <ellipse cx="90" cy="83" rx="70" ry="5" fill="rgba(239,68,68,0.25)" />

    {/* Car body — Ferrari red */}
    <rect x="10" y="34" width="160" height="40" rx="12" fill="#dc2626" />
    <rect x="10" y="34" width="160" height="40" rx="12" stroke="#f97316" strokeWidth="2.5" />

    {/* Body highlight sheen */}
    <rect x="14" y="36" width="152" height="10" rx="8" fill="white" fillOpacity="0.18" />

    {/* Cabin roof — dark red */}
    <path d="M44 34 L57 9 L122 9 L136 34Z" fill="#991b1b" stroke="#f97316" strokeWidth="2" />

    {/* Windshield — cool blue tint */}
    <path d="M62 31 L70 12 L114 12 L122 31Z" fill="#7dd3fc" fillOpacity="0.5" />
    {/* Side window */}
    <path d="M44 31 L57 12 L69 12 L60 31Z" fill="#7dd3fc" fillOpacity="0.35" />

    {/* Front headlights — bright white + yellow glow */}
    <ellipse cx="165" cy="50" rx="10" ry="7" fill="#ffffff" opacity="1" />
    <ellipse cx="170" cy="50" rx="20" ry="12" fill="#fde68a" fillOpacity="0.3" />

    {/* Tail lights — orange-red glow */}
    <rect x="10" y="40" width="10" height="18" rx="4" fill="#fb923c" opacity="1" />
    <rect x="4" y="38" width="13" height="22" rx="5" fill="#fb923c" fillOpacity="0.4" />

    {/* Neon underglow — hot orange */}
    <rect x="22" y="70" width="136" height="5" rx="2.5" fill="#f97316" fillOpacity="1" />
    <rect x="18" y="71" width="144" height="3" rx="1.5" fill="#fde68a" fillOpacity="0.4" />

    {/* Wheels — chrome silver with red rims */}
    <circle cx="44" cy="74" r="13" fill="#1c1917" stroke="#e5e7eb" strokeWidth="3" />
    <circle cx="44" cy="74" r="8" fill="#374151" />
    <circle cx="44" cy="74" r="5" fill="#dc2626" opacity="0.9" />
    <circle cx="44" cy="74" r="2.5" fill="#f9fafb" opacity="0.9" />

    <circle cx="136" cy="74" r="13" fill="#1c1917" stroke="#e5e7eb" strokeWidth="3" />
    <circle cx="136" cy="74" r="8" fill="#374151" />
    <circle cx="136" cy="74" r="5" fill="#dc2626" opacity="0.9" />
    <circle cx="136" cy="74" r="2.5" fill="#f9fafb" opacity="0.9" />

    {/* Door crease */}
    <line x1="90" y1="34" x2="90" y2="72" stroke="#f97316" strokeWidth="1.2" strokeOpacity="0.5" />

    {/* White racing stripe */}
    <rect x="28" y="43" width="124" height="4" rx="2" fill="white" fillOpacity="0.55" />

    {/* Roof antenna */}
    <line x1="115" y1="9" x2="121" y2="1" stroke="#f97316" strokeWidth="2" strokeOpacity="0.95" />
    <circle cx="121" cy="1" r="2.5" fill="#fde68a" opacity="1" />
  </svg>
);

// ─── Fire Particle (single flame tongue) ───────────────────────────────────────
const FIRE_COLORS = [
  ['#fff7aa', '#fde047'],   // white-yellow core
  ['#fde047', '#fb923c'],   // yellow → orange
  ['#fb923c', '#ef4444'],   // orange → red
  ['#ef4444', '#991b1b'],   // red → dark red
];

const FireParticle = ({ x, y, size, colorPair, dx, dy, duration }) => (
  <motion.div
    style={{
      position: 'fixed',
      left: x,
      top: y,
      pointerEvents: 'none',
      zIndex: 99999,
      width: size,
      height: size * 1.6,
      borderRadius: `${size * 0.5}px ${size * 0.5}px ${size * 0.3}px ${size * 0.3}px`,
      background: `radial-gradient(ellipse at 50% 80%, ${colorPair[0]}, ${colorPair[1]} 60%, transparent 100%)`,
      filter: `blur(${size * 0.18}px)`,
      originX: '50%',
      originY: '100%',
    }}
    initial={{ opacity: 1, scaleY: 1, scaleX: 1, x: 0, y: 0 }}
    animate={{
      opacity: [1, 0.8, 0],
      scaleY: [1, 1.4, 0.3],
      scaleX: [1, 0.7, 0.3],
      x: dx,
      y: dy,
      rotate: [(Math.random() - 0.5) * 30, (Math.random() - 0.5) * 60],
    }}
    transition={{ duration, ease: 'easeOut' }}
  />
);

// ─── Glow orb behind the car ───────────────────────────────────────────────────
const FireGlow = ({ x, y }) => (
  <motion.div
    style={{
      position: 'fixed',
      left: x - 20,
      top: y - 20,
      width: 50,
      height: 50,
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(251,146,60,0.7) 0%, rgba(239,68,68,0.3) 50%, transparent 75%)',
      pointerEvents: 'none',
      zIndex: 99998,
      filter: 'blur(4px)',
    }}
    initial={{ opacity: 0.9, scale: 0.6 }}
    animate={{ opacity: 0, scale: 2.2, x: -18 }}
    transition={{ duration: 0.55, ease: 'easeOut' }}
  />
);

// ─── Spark line ────────────────────────────────────────────────────────────────
const Spark = ({ x, y }) => {
  const angle = (Math.random() * 120 + 120) * (Math.PI / 180); // spray left
  const dist  = 20 + Math.random() * 40;
  return (
    <motion.div
      style={{
        position: 'fixed',
        left: x,
        top: y,
        width: 2 + Math.random() * 3,
        height: 2 + Math.random() * 3,
        borderRadius: '50%',
        background: Math.random() > 0.5 ? '#fde047' : '#fb923c',
        pointerEvents: 'none',
        zIndex: 100000,
        boxShadow: '0 0 4px #fb923c',
      }}
      initial={{ opacity: 1, x: 0, y: 0 }}
      animate={{
        opacity: 0,
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist - 10,
      }}
      transition={{ duration: 0.4 + Math.random() * 0.3, ease: 'easeOut' }}
    />
  );
};

// ─── Road Dashes ───────────────────────────────────────────────────────────────
const RoadDash = ({ x, bottom }) => (
  <motion.div
    style={{
      position: 'fixed',
      left: x,
      bottom: bottom,
      width: 28,
      height: 3,
      borderRadius: 2,
      background: 'rgba(251,146,60,0.5)',
      pointerEvents: 'none',
      zIndex: 99995,
      boxShadow: '0 0 6px rgba(251,146,60,0.4)',
    }}
    initial={{ opacity: 0.9, scaleX: 1 }}
    animate={{ opacity: 0, scaleX: 0 }}
    transition={{ duration: 0.55, ease: 'easeOut' }}
  />
);

// ─── Main Component ────────────────────────────────────────────────────────────
const CarNavigator = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [carX, setCarX] = useState(-120);
  const [flipped, setFlipped] = useState(false);
  const [fireParticles, setFireParticles] = useState([]);
  const [roadDashes, setRoadDashes] = useState([]);
  const [label, setLabel] = useState('');

  const animRef = useRef(null);
  const currentXRef = useRef(-120);
  const fireId = useRef(0);
  const dashId = useRef(0);

  // Spawn a burst of fire particles + glow + sparks behind car
  const addPuff = useCallback((x, goingLeft) => {
    const baseX = goingLeft ? x + 168 : x - 18;   // rear of car
    const baseY = window.innerHeight - ROAD_BOTTOM - 28;
    const burst = [];

    // 4-6 flame tongues
    const flameCount = 4 + Math.floor(Math.random() * 3);
    for (let i = 0; i < flameCount; i++) {
      const colorPair = FIRE_COLORS[Math.floor(Math.random() * FIRE_COLORS.length)];
      const size = 10 + Math.random() * 18;
      burst.push({
        id: fireId.current++,
        type: 'flame',
        x: baseX + (Math.random() * 14 - 7),
        y: baseY + (Math.random() * 8 - 4),
        size,
        colorPair,
        dx: goingLeft ? (20 + Math.random() * 30) : -(20 + Math.random() * 30),
        dy: -(10 + Math.random() * 28),
        duration: 0.35 + Math.random() * 0.3,
      });
    }

    // 1 glow orb
    burst.push({ id: fireId.current++, type: 'glow', x: baseX, y: baseY + 4 });

    // 3-5 sparks
    const sparkCount = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < sparkCount; i++) {
      burst.push({
        id: fireId.current++,
        type: 'spark',
        x: baseX + (Math.random() * 20 - 10),
        y: baseY + (Math.random() * 12 - 6),
      });
    }

    setFireParticles(p => [...p.slice(-80), ...burst]);
  }, []);

  const addDash = useCallback((x) => {
    setRoadDashes(p => [
      ...p.slice(-12),
      { id: dashId.current++, x: x + (Math.random() * 60 - 30) },
    ]);
  }, []);

  useEffect(() => {
    const onNavigate = (e) => {
      const { sectionLabel } = e.detail;

      const vw = window.innerWidth;
      const fromX = currentXRef.current < 0 ? -120 : currentXRef.current;
      const toX = vw * 0.42;
      const goLeft = toX < fromX;

      setFlipped(goLeft);
      setLabel(sectionLabel || '');
      setIsVisible(true);

      if (animRef.current) cancelAnimationFrame(animRef.current);

      // Phase 1: drive to centre
      const dur1 = 850;
      const t0 = performance.now();
      let lastPuff = 0, lastDash = 0;

      const phase1 = (now) => {
        const t = Math.min((now - t0) / dur1, 1);
        const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
        const nx = fromX + (toX - fromX) * e;
        currentXRef.current = nx;
        setCarX(nx);

        if (now - lastPuff > 75) { addPuff(nx, goLeft); lastPuff = now; }
        if (now - lastDash > 140) { addDash(nx); lastDash = now; }

        if (t < 1) {
          animRef.current = requestAnimationFrame(phase1);
        } else {
          // Brief pause then drive off to right (navigation handled by Navbar)
          setTimeout(() => {
            const dur2 = 480;
            const t1 = performance.now();
            const exitTo = vw + 140;

            const phase2 = (now2) => {
              const t2 = Math.min((now2 - t1) / dur2, 1);
              const e2 = t2 * t2; // ease-in
              const ex = toX + (exitTo - toX) * e2;
              currentXRef.current = ex;
              setCarX(ex);
              addPuff(ex, false);

              if (t2 < 1) {
                animRef.current = requestAnimationFrame(phase2);
              } else {
                setIsVisible(false);
                currentXRef.current = -120;
              }
            };
            animRef.current = requestAnimationFrame(phase2);
          }, 320);
        }
      };

      animRef.current = requestAnimationFrame(phase1);
    };

    window.addEventListener('carNavigate', onNavigate);
    return () => {
      window.removeEventListener('carNavigate', onNavigate);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [addPuff, addDash]);

  // Prune stale particles
  useEffect(() => {
    const t = setInterval(() => {
      setFireParticles(p => p.slice(-40));
      setRoadDashes(p => p.slice(-8));
    }, 1200);
    return () => clearInterval(t);
  }, []);

  const content = (
    <>
      {/* Glowing road line */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            key="road-line"
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'fixed',
              bottom: ROAD_BOTTOM - 2,
              left: 0,
              right: 0,
              height: 2,
              background: 'linear-gradient(90deg, transparent 0%, #06b6d4 20%, #06b6d4 80%, transparent 100%)',
              boxShadow: '0 0 12px rgba(6,182,212,0.4)',
              pointerEvents: 'none',
              zIndex: 99994,
              transformOrigin: 'left center',
            }}
          />
        )}
      </AnimatePresence>

      {/* Road dashes */}
      {roadDashes.map(d => (
        <RoadDash key={d.id} x={d.x} bottom={ROAD_BOTTOM + 6} />
      ))}

      {/* 🔥 Fire Particles */}
      {fireParticles.map(p => {
        if (p.type === 'flame') return <FireParticle key={p.id} {...p} />;
        if (p.type === 'glow')  return <FireGlow  key={p.id} x={p.x} y={p.y} />;
        if (p.type === 'spark') return <Spark     key={p.id} x={p.x} y={p.y} />;
        return null;
      })}

      {/* The Car */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            key="car-body"
            style={{
              position: 'fixed',
              bottom: ROAD_BOTTOM,
              left: carX,
              pointerEvents: 'none',
              zIndex: 99998,
              filter: 'drop-shadow(0 0 16px rgba(239,68,68,0.95)) drop-shadow(0 0 32px rgba(249,115,22,0.6)) drop-shadow(0 6px 14px rgba(0,0,0,0.8))',
            }}
            initial={{ opacity: 0, y: 24, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.85 }}
            transition={{ duration: 0.3, ease: 'backOut' }}
          >
            {/* Destination badge */}
            <AnimatePresence>
              {label && (
                <motion.div
                  key="badge"
                  initial={{ opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ delay: 0.1, duration: 0.25 }}
                  style={{
                    position: 'absolute',
                    bottom: '52px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(6, 182, 212, 0.12)',
                    border: '1px solid rgba(6, 182, 212, 0.5)',
                    borderRadius: '8px',
                    padding: '3px 12px',
                    fontSize: '11px',
                    fontWeight: 800,
                    color: '#06b6d4',
                    whiteSpace: 'nowrap',
                    backdropFilter: 'blur(12px)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    boxShadow: '0 0 12px rgba(6,182,212,0.2)',
                  }}
                >
                  ▶ {label}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Speed lines (left side of car) */}
            <div style={{ position: 'relative' }}>
              {[0, 1, 2].map(i => (
                <motion.div
                  key={`speed-${i}`}
                  style={{
                    position: 'absolute',
                    right: '100%',
                    top: `${8 + i * 9}px`,
                    height: 2,
                    background: `rgba(251,146,60,${0.8 - i * 0.2})`,
                    borderRadius: 2,
                    transformOrigin: 'right center',
                    boxShadow: `0 0 6px rgba(251,146,60,0.6)`,
                  }}
                  animate={{
                    width: [0, 24 + i * 8, 0],
                    opacity: [0, 0.9, 0],
                  }}
                  transition={{
                    duration: 0.38,
                    repeat: Infinity,
                    repeatDelay: 0.05,
                    delay: i * 0.1,
                  }}
                />
              ))}

              <CarSVG flipped={flipped} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  // Portal to document.body — bypasses ALL parent CSS clipping/overflow
  return createPortal(content, document.body);
};

export default CarNavigator;
