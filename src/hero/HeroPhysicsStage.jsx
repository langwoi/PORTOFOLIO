import { useState, useRef, useCallback, useImperativeHandle, forwardRef } from 'react';
import { motion } from 'framer-motion';

const INITIAL_LETTERS = [
  { id: 'p1', char: 'P', wordIdx: 0, letterIdx: 0 },
  { id: 'p2', char: 'o', wordIdx: 0, letterIdx: 1 },
  { id: 'p3', char: 'r', wordIdx: 0, letterIdx: 2 },
  { id: 'p4', char: 't', wordIdx: 0, letterIdx: 3 },
  { id: 'p5', char: 'o', wordIdx: 0, letterIdx: 4 },
  { id: 'p6', char: 'f', wordIdx: 0, letterIdx: 5 },
  { id: 'p7', char: 'o', wordIdx: 0, letterIdx: 6 },
  { id: 'p8', char: 'l', wordIdx: 0, letterIdx: 7 },
  { id: 'p9', char: 'i', wordIdx: 0, letterIdx: 8 },
  { id: 'p10', char: 'o', wordIdx: 0, letterIdx: 9 },
  { id: 'r1', char: 'G', wordIdx: 1, letterIdx: 0 },
  { id: 'e1', char: 'a', wordIdx: 1, letterIdx: 1 },
  { id: 'y1', char: 'l', wordIdx: 1, letterIdx: 2 },
  { id: 'h1', char: 'a', wordIdx: 1, letterIdx: 3 },
  { id: 'a1', char: 'n', wordIdx: 1, letterIdx: 4 },
  { id: 'n1', char: 'g', wordIdx: 1, letterIdx: 5 },
  { id: 'd1', char: 'C', wordIdx: 2, letterIdx: 0 },
  { id: 'a2', char: 'i', wordIdx: 2, letterIdx: 1 },
  { id: 's1', char: 'p', wordIdx: 2, letterIdx: 2 },
  { id: 't1', char: 't', wordIdx: 2, letterIdx: 3 },
  { id: 'r2', char: 'a', wordIdx: 2, letterIdx: 4 },
];

export const HeroPhysicsStage = forwardRef(
  ({ onSplash, onRipple, onDuckExpressionChange }, ref) => {
    const [letters, setLetters] = useState(() =>
      INITIAL_LETTERS.map((item) => ({
        ...item,
        posX: 0,
        posY: 0,
        wobble: 0
      }))
    );
    const [activeGrabbedId, setActiveGrabbedId] = useState(null);
    const [duckExpression, setDuckExpression] = useState('normal');
    const duckImpactTimeoutRef = useRef(null);
    const lastRippleTimeRef = useRef(0);
    const returnTimeoutRef = useRef(null);

    const updateDuckExpression = useCallback((expr) => {
      setDuckExpression(expr);
      if (onDuckExpressionChange) {
        onDuckExpressionChange(expr);
      }
    }, [onDuckExpressionChange]);

    const resolveCollisions = useCallback(
      (sourceId, centerX, centerY, intensity = 1) => {
        let didHitAny = false;
        const isMobile = typeof window !== 'undefined' ? window.innerWidth < 640 : false;
        const minThreshold = isMobile ? 65 : 130;
        const maxDisplacement = isMobile ? 18 : 50;

        setLetters((prev) => {
          return prev.map((other) => {
            if (other.id === sourceId) return other;

            const otherEl = document.getElementById(`letter-${other.id}`);
            if (!otherEl) return other;

            const otherRect = otherEl.getBoundingClientRect();
            const otherCenterX = otherRect.left + otherRect.width / 2;
            const otherCenterY = otherRect.top + otherRect.height / 2;

            let dx = otherCenterX - centerX;
            let dy = otherCenterY - centerY;
            let dist = Math.sqrt(dx ** 2 + dy ** 2);

            if (dist < 1) {
              dx = (Math.random() - 0.5) * 50 || 30;
              dy = (Math.random() - 0.5) * 50 || 30;
              dist = Math.sqrt(dx ** 2 + dy ** 2);
            }

            if (dist < minThreshold) {
              didHitAny = true;
              const overlap = (minThreshold - dist) / minThreshold;
              const force = overlap * (isMobile ? 35 : 70) * Math.max(0.8, intensity);

              const pushX = (dx / dist) * force;
              const pushY = (dy / dist) * (force * 0.85);
              const wobbleAngle = (dx > 0 ? 10 : -10) * overlap * Math.max(0.8, intensity);

              onRipple(otherCenterX, otherCenterY, 55);

              return {
                ...other,
                posX: Math.max(-maxDisplacement, Math.min(maxDisplacement, other.posX + pushX)),
                posY: Math.max(-maxDisplacement, Math.min(maxDisplacement, other.posY + pushY)),
                wobble: wobbleAngle
              };
            }

            return other;
          });
        });

        if (returnTimeoutRef.current) clearTimeout(returnTimeoutRef.current);
        returnTimeoutRef.current = setTimeout(() => {
          setLetters((prev) => prev.map((l) => ({ ...l, posX: 0, posY: 0, wobble: 0 })));
        }, 1200);

        return didHitAny;
      },
      [onRipple]
    );

    const handleLetterDragStart = (id) => {
      setActiveGrabbedId(id);
    };

    const handleLetterDragEnd = (id, _e, info) => {
      setActiveGrabbedId(null);
      const speed = Math.sqrt(info.velocity.x ** 2 + info.velocity.y ** 2);
      const intensity = Math.min(2.8, Math.max(0.9, speed / 200));

      onSplash(info.point.x, info.point.y, intensity);

      const droppedEl = document.getElementById(`letter-${id}`);
      if (!droppedEl) return;
      const droppedRect = droppedEl.getBoundingClientRect();
      const droppedCenterX = droppedRect.left + droppedRect.width / 2;
      const droppedCenterY = droppedRect.top + droppedRect.height / 2;

      setLetters((prev) =>
        prev.map((item) => {
          if (item.id === id) {
            return {
              ...item,
              posX: item.posX + info.offset.x,
              posY: item.posY + info.offset.y,
              wobble: 0
            };
          }
          return item;
        })
      );

      resolveCollisions(id, droppedCenterX, droppedCenterY, intensity);

      setTimeout(() => {
        setLetters((prev) => prev.map((l) => ({ ...l, wobble: 0 })));
      }, 600);
    };

    const handleDuckDrop = (clientX, clientY, velocity) => {
      onSplash(clientX, clientY, velocity);

      const didHit = resolveCollisions('duck', clientX, clientY, velocity * 1.3);

      if (didHit) {
        updateDuckExpression('impact');
        if (duckImpactTimeoutRef.current) clearTimeout(duckImpactTimeoutRef.current);
        duckImpactTimeoutRef.current = setTimeout(() => {
          updateDuckExpression('normal');
        }, 1100);
      } else {
        updateDuckExpression('normal');
      }

      setTimeout(() => {
        setLetters((prev) => prev.map((l) => ({ ...l, wobble: 0 })));
      }, 600);
    };

    const handleDuckSwim = (duckX, duckY) => {
      const now = performance.now();
      if (now - lastRippleTimeRef.current > 380) {
        lastRippleTimeRef.current = now;
        onRipple(duckX, duckY, 45);
      }

      let didHitLetter = false;

      setLetters((prev) => {
        let moved = false;
        const updated = prev.map((letter) => {
          const el = document.getElementById(`letter-${letter.id}`);
          if (!el) return letter;

          const rect = el.getBoundingClientRect();
          const letterCenterX = rect.left + rect.width / 2;
          const letterCenterY = rect.top + rect.height / 2;

          const dx = letterCenterX - duckX;
          const dy = letterCenterY - duckY;
          const dist = Math.sqrt(dx ** 2 + dy ** 2);

          const isMobile = typeof window !== 'undefined' ? window.innerWidth < 640 : false;
          const hitThreshold = isMobile ? 55 : 105;
          const maxDisplacement = isMobile ? 18 : 45;

          if (dist < hitThreshold && dist > 0) {
            moved = true;
            didHitLetter = true;
            const pushY = dy >= 0 ? (isMobile ? 10 : 22) : (isMobile ? -10 : -22);
            const pushX = dx >= 0 ? (isMobile ? 8 : 14) : (isMobile ? -4 : -6);
            const wobble = dy >= 0 ? 8 : -8;

            onRipple(letterCenterX, letterCenterY, 55);

            return {
              ...letter,
              posX: Math.max(-maxDisplacement, Math.min(maxDisplacement, letter.posX + pushX)),
              posY: Math.max(-maxDisplacement, Math.min(maxDisplacement, letter.posY + pushY)),
              wobble
            };
          }

          return letter;
        });

        return moved ? updated : prev;
      });

      if (didHitLetter) {
        updateDuckExpression('impact');
        if (duckImpactTimeoutRef.current) clearTimeout(duckImpactTimeoutRef.current);
        duckImpactTimeoutRef.current = setTimeout(() => {
          updateDuckExpression('normal');
        }, 900);

        if (returnTimeoutRef.current) clearTimeout(returnTimeoutRef.current);
        returnTimeoutRef.current = setTimeout(() => {
          setLetters((prev) => prev.map((l) => ({ ...l, posX: 0, posY: 0, wobble: 0 })));
        }, 1200);
      }
    };

    useImperativeHandle(ref, () => ({
      handleDuckDrop,
      handleDuckSwim,
      duckExpression
    }));

    const portfolio = letters.filter((l) => l.wordIdx === 0);
    const word1 = letters.filter((l) => l.wordIdx === 1);
    const word2 = letters.filter((l) => l.wordIdx === 2);

    const renderLetter = (letter) => {
      const isGrabbed = activeGrabbedId === letter.id;
      const phaseDelay = (letter.wordIdx * 7 + letter.letterIdx) * 0.18;

      return (
        <motion.div
          key={letter.id}
          id={`letter-${letter.id}`}
          drag
          dragMomentum={false}
          dragElastic={0}
          onDragStart={() => handleLetterDragStart(letter.id)}
          onDragEnd={(e, info) => handleLetterDragEnd(letter.id, e, info)}
          style={{ touchAction: 'none' }}
          animate={{
            x: letter.posX,
            y: isGrabbed ? letter.posY - 28 : letter.posY,
            rotate: isGrabbed ? (letter.letterIdx % 2 === 0 ? 6 : -6) : letter.wobble,
            scale: isGrabbed ? 1.22 : 1,
            zIndex: isGrabbed ? 60 : 20
          }}
          transition={{
            type: 'spring',
            stiffness: 170,
            damping: 17,
            mass: 0.8
          }}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 1.25 }}
          className="hero-physics-stage__letter"
        >
          <motion.div
            animate={
              isGrabbed
                ? { y: 0, rotate: 0 }
                : {
                    y: [0, -7, 0, 6, 0],
                    rotate: [0, -1.2, 0, 1.2, 0]
                  }
            }
            transition={{
              repeat: Infinity,
              duration: 3.8,
              delay: phaseDelay,
              ease: 'easeInOut'
            }}
            className="hero-physics-stage__letter-inner"
          >
            <span className="hero-physics-stage__glyph">
              {letter.char}
            </span>
          </motion.div>
        </motion.div>
      );
    };

    return (
      <div className="hero-physics-stage" role="heading" aria-level="1">
        <div className="hero-physics-stage__words">
          <div className="hero-physics-stage__word">
            {portfolio.map(renderLetter)}
          </div>
          <div className="hero-physics-stage__name">
            <div className="hero-physics-stage__word">
              {word1.map(renderLetter)}
            </div>
            <div className="hero-physics-stage__word">
              {word2.map(renderLetter)}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

HeroPhysicsStage.displayName = 'HeroPhysicsStage';