import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// site tokens
const PAPER = '#f3efe8';
const INK = '#151b17';
const INK3 = '#6d736e';
const GREEN = '#2f4a3c';

// emilkowalski/skills: ease-out for anything arriving
const easeOut = Easing.bezier(0.23, 1, 0.32, 1);

const RING_LEN = 2 * Math.PI * 54;
const ARC_LEN = 160;
const WORD = 'the united crafts';

const ramp = (f: number, from: number, to: number, ease = easeOut) =>
  interpolate(f, [from, to], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  // 1. a thin ring traces the circle
  const ring = ramp(frame, 0, 44);
  // 2. the C sweeps round inside it
  const arc = ramp(frame, 8, 60);
  // 3. the square lands like a lid settling — the one spring in the film
  const lid = spring({
    frame: frame - 46,
    fps,
    config: {damping: 15, stiffness: 170, mass: 0.6},
  });
  // 5. hold, then dissolve into the page's own paper colour
  const out = ramp(frame, durationInFrames - 24, durationInFrames - 2);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PAPER,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 52,
          opacity: 1 - out,
          transform: `scale(${1 - out * 0.015})`,
        }}
      >
        <svg width={360} height={360} viewBox="0 0 120 120" style={{overflow: 'visible'}}>
          <circle
            cx={60}
            cy={60}
            r={54}
            fill="none"
            stroke={GREEN}
            strokeWidth={0.9}
            strokeOpacity={0.5}
            strokeDasharray={RING_LEN}
            strokeDashoffset={RING_LEN * (1 - ring)}
            transform="rotate(-90 60 60)"
          />
          <path
            d="M 82.63 37.37 A 32 32 0 1 0 87.71 76"
            fill="none"
            stroke={GREEN}
            strokeWidth={10.5}
            strokeDasharray={ARC_LEN}
            strokeDashoffset={ARC_LEN * (1 - arc)}
          />
          <g
            style={{
              transformBox: 'fill-box',
              transformOrigin: '50% 100%',
            }}
            transform={`translate(0 ${(1 - lid) * -22}) `}
            opacity={Math.min(1, lid * 1.6)}
          >
            <path
              d="M 89.9 49.2 H 99.9 V 65.2 H 83.9 V 55.2 A 6 6 0 0 1 89.9 49.2 Z"
              fill={GREEN}
            />
          </g>
        </svg>

        {/* 4. the wordmark rises out of a short blur, letter by letter */}
        <div
          style={{
            fontFamily: 'Onest',
            fontSize: 76,
            fontWeight: 400,
            letterSpacing: '-0.02em',
            color: INK,
            display: 'flex',
            whiteSpace: 'pre',
          }}
        >
          {WORD.split('').map((ch, i) => {
            const t = ramp(frame, 66 + i * 1.6, 66 + i * 1.6 + 34);
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  opacity: t,
                  transform: `translateY(${(1 - t) * 16}px)`,
                  filter: `blur(${(1 - t) * 6}px)`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>

        <div
          style={{
            fontFamily: 'Onest',
            fontSize: 30,
            color: INK3,
            marginTop: -28,
            opacity: ramp(frame, 104, 126),
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          Bakı · 2017
        </div>
      </div>
    </AbsoluteFill>
  );
};
