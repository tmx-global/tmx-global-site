'use client';
import { useEffect } from 'react';
import {
  MotionValue,
  motion,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'motion/react';

const TRANSITION = {
  type: 'spring' as const,
  stiffness: 280,
  damping: 20,
  mass: 0.3,
};

function Digit({ value, place }: { value: number; place: number }) {
  const digit = Math.floor(value / place) % 10;
  const still = useReducedMotion();
  const mv = useSpring(digit, TRANSITION);

  useEffect(() => {
    if (still) mv.jump(digit);
    else mv.set(digit);
  }, [mv, digit, still]);

  return (
    <span className='pointer-events-none relative inline-block w-[1ch] leading-none tabular-nums'>
      <span className='invisible'>0</span>
      {Array.from({ length: 10 }, (_, i) => (
        <Number key={i} mv={mv} number={i} />
      ))}
    </span>
  );
}

// Digits pass each other by fading, with no window to cut them off. A digit is
// fully gone before it is one step away, so only the current one shows at rest.
function Number({ mv, number }: { mv: MotionValue<number>; number: number }) {
  const away = useTransform(mv, (v) => {
    const o = (((number - v) % 10) + 10) % 10;
    return o > 5 ? o - 10 : o;
  });
  const y = useTransform(away, (o) => `${o * 0.6}em`);
  const opacity = useTransform(away, (o) => Math.max(0, 1 - Math.max(0, Math.abs(o) - 0.04) * 1.3));

  return (
    <motion.span
      style={{ y, opacity }}
      className='absolute inset-0 flex items-center justify-center'
    >
      {number}
    </motion.span>
  );
}

type SlidingNumberProps = {
  value: number;
  padStart?: boolean;
  decimalSeparator?: string;
};

export function SlidingNumber({
  value,
  padStart = false,
  decimalSeparator = '.',
}: SlidingNumberProps) {
  const absValue = Math.abs(value);
  const [integerPart, decimalPart] = absValue.toString().split('.');
  const integerValue = parseInt(integerPart, 10);
  const paddedInteger =
    padStart && integerValue < 10 ? `0${integerPart}` : integerPart;
  const integerDigits = paddedInteger.split('');
  const integerPlaces = integerDigits.map((_, i) =>
    Math.pow(10, integerDigits.length - i - 1)
  );

  return (
    <span className='flex items-center'>
      {value < 0 && '-'}
      {integerDigits.map((_, index) => (
        <Digit
          key={`pos-${integerPlaces[index]}`}
          value={integerValue}
          place={integerPlaces[index]}
        />
      ))}
      {decimalPart && (
        <>
          <span>{decimalSeparator}</span>
          {decimalPart.split('').map((_, index) => (
            <Digit
              key={`decimal-${index}`}
              value={parseInt(decimalPart, 10)}
              place={Math.pow(10, decimalPart.length - index - 1)}
            />
          ))}
        </>
      )}
    </span>
  );
}
