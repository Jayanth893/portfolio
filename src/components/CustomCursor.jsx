import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * HumanCursor — A clear detailed human silhouette as the cursor.
 * - Proper body shape (head, neck, torso, arms, legs)
 * - Walks while moving, stands idle
 * - Waves hand + jumps on hover
 * - Faces direction of movement
 */

// ─── Detailed Human SVG ────────────────────────────────────────────────────────
const HumanSVG = ({ isMoving, isHovering, flipX }) => {
  const legSwing  = isMoving ? [-18, 18]  : [0, 0];
  const armSwing  = isMoving ? [-22, 22]  : isHovering ? [-50, -20] : [0, 0];
  const armSwing2 = isMoving ? [22, -22]  : isHovering ? [20, 40]   : [0, 0];
  const dur       = isMoving ? 0.32        : 0.5;

  return (
    <svg
      width="44"
      height="64"
      viewBox="0 0 44 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        transform: flipX ? 'scaleX(-1)' : 'scaleX(1)',
        transition: 'transform 0.15s ease',
        overflow: 'visible',
        display: 'block',
      }}
    >
      <defs>
        <radialGradient id="bodyGrad" cx="50%" cy="40%" r="50%">
          <stop offset="0%"   stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </radialGradient>
        <radialGradient id="headGrad" cx="40%" cy="35%" r="60%">
          <stop offset="0%"   stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#0284c7" />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* ── Shadow ── */}
      <ellipse cx="22" cy="62" rx="10" ry="2.5" fill="rgba(6,182,212,0.25)" />

      {/* ── Left Leg (back) ── */}
      <motion.g
        style={{ originX: '22px', originY: '38px' }}
        animate={{ rotate: legSwing[0] }}
        transition={{ duration: dur, repeat: isMoving ? Infinity : 0, repeatType: 'mirror', ease: 'easeInOut' }}
      >
        {/* Upper left leg */}
        <rect x="15" y="38" width="8" height="14" rx="4" fill="#0369a1" />
        {/* Lower left leg */}
        <rect x="15" y="50" width="7" height="11" rx="3.5" fill="#0284c7" />
        {/* Left shoe */}
        <ellipse cx="18" cy="61" rx="6" ry="2.5" fill="#075985" />
      </motion.g>

      {/* ── Right Leg (front) ── */}
      <motion.g
        style={{ originX: '22px', originY: '38px' }}
        animate={{ rotate: legSwing[1] }}
        transition={{ duration: dur, repeat: isMoving ? Infinity : 0, repeatType: 'mirror', ease: 'easeInOut', delay: dur / 2 }}
      >
        {/* Upper right leg */}
        <rect x="21" y="38" width="8" height="14" rx="4" fill="#0284c7" />
        {/* Lower right leg */}
        <rect x="22" y="50" width="7" height="11" rx="3.5" fill="#38bdf8" />
        {/* Right shoe */}
        <ellipse cx="26" cy="61" rx="6" ry="2.5" fill="#0369a1" />
      </motion.g>

      {/* ── Torso ── */}
      <rect x="12" y="21" width="20" height="20" rx="6" fill="url(#bodyGrad)" />

      {/* Shirt collar notch */}
      <path d="M19 21 L22 26 L25 21" fill="none" stroke="#7dd3fc" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Belt / waist line */}
      <rect x="12" y="36" width="20" height="3" rx="1.5" fill="#0369a1" opacity="0.7" />

      {/* Shirt buttons */}
      <circle cx="22" cy="27" r="1"   fill="#7dd3fc" opacity="0.7" />
      <circle cx="22" cy="31" r="0.9" fill="#7dd3fc" opacity="0.5" />

      {/* ── Left Arm ── */}
      <motion.g
        style={{ originX: '14px', originY: '23px' }}
        animate={{ rotate: armSwing[0] }}
        transition={{ duration: dur, repeat: (isMoving || isHovering) ? Infinity : 0, repeatType: 'mirror', ease: 'easeInOut' }}
      >
        <rect x="5" y="22" width="8" height="13" rx="4" fill="#0ea5e9" />
        {/* Left hand */}
        <circle cx="9" cy="36" r="3.5" fill="#38bdf8" />
      </motion.g>

      {/* ── Right Arm ── */}
      <motion.g
        style={{ originX: '30px', originY: '23px' }}
        animate={{ rotate: armSwing2[0] }}
        transition={{ duration: dur, repeat: (isMoving || isHovering) ? Infinity : 0, repeatType: 'mirror', ease: 'easeInOut', delay: dur / 2 }}
      >
        <rect x="31" y="22" width="8" height="13" rx="4" fill="#0ea5e9" />
        {/* Right hand */}
        <circle cx="35" cy="36" r="3.5" fill="#38bdf8" />
      </motion.g>

      {/* ── Neck ── */}
      <rect x="18" y="14" width="8" height="9" rx="3" fill="#38bdf8" />

      {/* ── Head ── */}
      <circle cx="22" cy="10" r="9" fill="url(#headGrad)" filter="url(#glow)" />

      {/* Face — eyes */}
      <circle cx="19" cy="9"  r="1.5" fill="white" />
      <circle cx="25" cy="9"  r="1.5" fill="white" />
      <circle cx="19.5" cy="9.4" r="0.8" fill="#075985" />
      <circle cx="25.5" cy="9.4" r="0.8" fill="#075985" />

      {/* Face — smile / open mouth on hover */}
      {isHovering ? (
        <ellipse cx="22" cy="13.5" rx="3" ry="2" fill="#075985" />
      ) : (
        <path d="M19 13 Q22 15.5 25 13" stroke="#075985" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      )}

      {/* Hair */}
      <path d="M13 9 Q14 3 22 2 Q30 3 31 9" fill="#0369a1" />

      {/* Ear left */}
      <ellipse cx="13" cy="10" rx="2" ry="2.8" fill="#0ea5e9" />
      {/* Ear right */}
      <ellipse cx="31" cy="10" rx="2" ry="2.8" fill="#0ea5e9" />
    </svg>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const HumanCursor = () => {
  const [pos, setPos]           = useState({ x: -300, y: -300 });
  const [isMoving, setIsMoving] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [flipX, setFlipX]       = useState(false);
  const lastX     = useRef(-300);
  const moveTimer = useRef(null);

  useEffect(() => {
    document.body.style.cursor = 'none';

    const onMove = (e) => {
      const x = e.clientX, y = e.clientY;
      if (x < lastX.current - 3) setFlipX(true);
      else if (x > lastX.current + 3) setFlipX(false);
      lastX.current = x;
      setPos({ x, y });
      setIsMoving(true);
      clearTimeout(moveTimer.current);
      moveTimer.current = setTimeout(() => setIsMoving(false), 130);
    };

    const onOver = (e) => {
      const t = e.target;
      setIsHovering(
        t.tagName === 'A' || t.tagName === 'BUTTON' ||
        !!t.closest('a') || !!t.closest('button') ||
        t.getAttribute('role') === 'button'
      );
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseover', onOver);
    return () => {
      document.body.style.cursor = '';
      clearTimeout(moveTimer.current);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
    };
  }, []);

  const content = (
    <>
      {/* The Human */}
      <motion.div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          pointerEvents: 'none',
          zIndex: 999999,
          willChange: 'transform',
        }}
        animate={{
          x: pos.x - 22,
          y: pos.y - 58,   // head/feet — feet touch cursor point
          ...(isHovering ? { y: pos.y - 68 } : {}), // jump on hover
        }}
        transition={{ type: 'spring', stiffness: 520, damping: 38, mass: 0.45 }}
      >
        <HumanSVG isMoving={isMoving} isHovering={isHovering} flipX={flipX} />

        {/* Hover "Click!" badge */}
        <AnimatePresence>
          {isHovering && (
            <motion.div
              key="click-badge"
              initial={{ opacity: 0, y: 4, scale: 0.7 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.18 }}
              style={{
                position: 'absolute',
                top: -14,
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(6,182,212,0.18)',
                border: '1px solid rgba(6,182,212,0.6)',
                borderRadius: 6,
                padding: '2px 8px',
                fontSize: 10,
                fontWeight: 800,
                color: '#38bdf8',
                whiteSpace: 'nowrap',
                letterSpacing: '0.07em',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 0 10px rgba(6,182,212,0.3)',
              }}
            >
              👆 Click!
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Tiny cursor dot at exact pointer position for precision */}
      <motion.div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 4,
          height: 4,
          borderRadius: '50%',
          background: '#06b6d4',
          pointerEvents: 'none',
          zIndex: 1000000,
          boxShadow: '0 0 6px #06b6d4',
        }}
        animate={{ x: pos.x - 2, y: pos.y - 2 }}
        transition={{ type: 'tween', ease: 'linear', duration: 0 }}
      />
    </>
  );

  return createPortal(content, document.body);
};

export default HumanCursor;
