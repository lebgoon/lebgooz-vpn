import React, { useEffect, useMemo, useState } from 'react';
import {
  NATSUKI_BASE_GRID,
  NATSUKI_HEIGHT,
  NATSUKI_PALETTE,
  NATSUKI_WIDTH,
} from '../data/natsukiSpriteData';

export type NatsukiMood = 'idle' | 'hover' | 'flustered' | 'checking' | 'connected';

interface NatsukiPixelProps {
  mood: NatsukiMood;
  quote: string;
  pokeCount: number;
  onPoke: () => void;
}

function setSlice(row: string, col: number, patch: string): string {
  if (col < 0 || col >= row.length) return row;
  return row.slice(0, col) + patch + row.slice(col + patch.length);
}

function applyFaceOverlays(
  mood: NatsukiMood,
  blink: boolean,
  bobFrame: boolean
): string[] {
  const rows = [...NATSUKI_BASE_GRID];

  // Subtle pout definition on the extended 88x58 face (rows 48..50, cols 53..56)
  if (mood === 'idle') {
    rows[49] = setSlice(rows[49], 54, '!!');
    rows[50] = setSlice(rows[50], 53, 'o');
  }

  // Natural blinking or happy closed eyes on exact 88x58 eye coordinates
  if (blink || mood === 'connected') {
    // Cover left eye (rows 31..37, cols 40..48)
    for (let y = 31; y <= 37; y++) {
      rows[y] = setSlice(rows[y], 40, '%%%%%%%%');
    }
    // Cover right eye (rows 34..39, cols 59..66)
    for (let y = 34; y <= 39; y++) {
      rows[y] = setSlice(rows[y], 59, '%%%%%%%');
    }

    if (mood === 'connected' && !blink) {
      // Happy curved "^ ^" eyes
      rows[34] = setSlice(rows[34], 41, '!!!!!!');
      rows[35] = setSlice(rows[35], 40, '!%%%%%%!');
      rows[36] = setSlice(rows[36], 60, '!!!!!');
      rows[37] = setSlice(rows[37], 59, '!%%%%%!');
    } else {
      // Closed blink lash lines
      rows[35] = setSlice(rows[35], 40, '!!!!!!!!');
      rows[37] = setSlice(rows[37], 59, '!!!!!!!');
    }
  } else if (mood === 'checking') {
    // Focused squinting upper lids
    rows[31] = setSlice(rows[31], 40, '%%%%%%%%');
    rows[32] = setSlice(rows[32], 40, '!!!!!!!!');
    rows[34] = setSlice(rows[34], 59, '%%%%%%%');
    rows[35] = setSlice(rows[35], 59, '!!!!!!!');
  }

  // Cheek blush & mouth expression overlays
  if (mood === 'flustered') {
    rows[39] = setSlice(rows[39], 40, '~+~+~+');
    rows[40] = setSlice(rows[40], 40, '+~+~+~');
    rows[41] = setSlice(rows[41], 58, '~+~+~');
    rows[42] = setSlice(rows[42], 58, '+~+~+');
    // Open shouting tsundere mouth ("B-Baka!")
    rows[48] = setSlice(rows[48], 53, '!!!!');
    rows[49] = setSlice(rows[49], 53, '!nn!');
    rows[50] = setSlice(rows[50], 53, '!nn!');
    rows[51] = setSlice(rows[51], 53, '!!!!');
  } else if (mood === 'hover' || mood === 'connected') {
    rows[39] = setSlice(rows[39], 41, '+~+~');
    rows[41] = setSlice(rows[41], 59, '+~+~');
    if (mood === 'connected') {
      // Cheerful open smile
      rows[48] = setSlice(rows[48], 52, '!!!!!');
      rows[49] = setSlice(rows[49], 53, 'nnu!');
      rows[50] = setSlice(rows[50], 53, '!!!');
    } else {
      rows[49] = setSlice(rows[49], 53, '!%!');
      rows[50] = setSlice(rows[50], 54, '!');
    }
  }

  // Pixel anger cross (💢) at upper right when flustered
  if (mood === 'flustered') {
    const dy = bobFrame ? 0 : 1;
    rows[5 + dy] = setSlice(rows[5 + dy], 75, '~.~');
    rows[6 + dy] = setSlice(rows[6 + dy], 75, '.~.');
    rows[7 + dy] = setSlice(rows[7 + dy], 75, '~.~');
  }

  // Pixel sparkles when connected
  if (mood === 'connected') {
    const dy = bobFrame ? 0 : 1;
    rows[5 + dy] = setSlice(rows[5 + dy], 8, '.*.');
    rows[6 + dy] = setSlice(rows[6 + dy], 8, '***');
    rows[7 + dy] = setSlice(rows[7 + dy], 8, '.*.');
    rows[6 + dy] = setSlice(rows[6 + dy], 77, '.^.');
    rows[7 + dy] = setSlice(rows[7 + dy], 77, '^^^');
    rows[8 + dy] = setSlice(rows[8 + dy], 77, '.^.');
  }

  // Node ping spark when checking
  if (mood === 'checking') {
    const dy = bobFrame ? 0 : 1;
    rows[6 + dy] = setSlice(rows[6 + dy], 77, '.^.');
    rows[7 + dy] = setSlice(rows[7 + dy], 77, '^^^');
    rows[8 + dy] = setSlice(rows[8 + dy], 77, '.^.');
  }

  return rows;
}

export const NatsukiPixel: React.FC<NatsukiPixelProps> = ({
  mood,
  quote,
  pokeCount,
  onPoke,
}) => {
  const [blink, setBlink] = useState(false);
  const [bobFrame, setBobFrame] = useState(false);
  const [isWiggling, setIsWiggling] = useState(false);

  useEffect(() => {
    const bobInterval = window.setInterval(() => {
      setBobFrame((prev) => !prev);
    }, mood === 'flustered' ? 260 : 580);
    return () => window.clearInterval(bobInterval);
  }, [mood]);

  useEffect(() => {
    const blinkInterval = window.setInterval(() => {
      setBlink(true);
      window.setTimeout(() => setBlink(false), 150);
    }, 3300);
    return () => window.clearInterval(blinkInterval);
  }, []);

  useEffect(() => {
    if (pokeCount === 0) return;
    setIsWiggling(true);
    const t = window.setTimeout(() => setIsWiggling(false), 300);
    return () => window.clearTimeout(t);
  }, [pokeCount]);

  const grid = useMemo(
    () => applyFaceOverlays(mood, blink, bobFrame),
    [mood, blink, bobFrame]
  );

  return (
    <div className="flex flex-col items-center justify-center select-none">
      <button
        type="button"
        onClick={onPoke}
        aria-label="Interact with pixel Natsuki"
        title="Click to interact with Natsuki (or press N)"
        className={`group relative flex flex-col items-center justify-center rounded-md p-1 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 cursor-pointer ${
          isWiggling ? '-translate-y-1 scale-[1.03]' : 'hover:scale-[1.02]'
        }`}
      >
        <svg
          viewBox={`0 0 ${NATSUKI_WIDTH} ${NATSUKI_HEIGHT}`}
          className={`w-72 h-48 sm:w-80 sm:h-52 pixel-crisp transition-transform duration-200 ${
            bobFrame ? '-translate-y-0.5' : 'translate-y-0'
          }`}
          role="img"
          aria-label="Extended detailed pixel art portrait of Natsuki's face"
        >
          {grid.map((row, y) =>
            row.split('').map((cell, x) => {
              const fill = NATSUKI_PALETTE[cell];
              if (!fill || fill === 'transparent') return null;
              return (
                <rect
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  width={1}
                  height={1}
                  fill={fill}
                />
              );
            })
          )}
        </svg>
      </button>

      <div className="mt-1 px-3 text-center max-w-[330px]">
        <p className="font-mono text-[12px] leading-snug text-pink-300/95 min-h-[2.25rem]">
          &ldquo;{quote}&rdquo;
        </p>
        <p className="mt-0.5 font-mono text-[11px] text-slate-400">
          Natsuki · click portrait or press [N]
        </p>
      </div>
    </div>
  );
};
