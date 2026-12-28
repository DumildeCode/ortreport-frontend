export type RevealVariant =
  | 'up-10'
  | 'up-20'
  | 'up-30'
  | 'up-40'
  | 'up-50'
  | 'up-60'
  | 'down-10'
  | 'down-20'
  | 'down-30'
  | 'left-50'
  | 'right-50'
  | 'fade'
  | 'scale-90'
  | 'card'
  | 'blue-bg';

export interface RevealDataAttributes {
  'data-reveal': RevealVariant;
  'data-reveal-delay': string;
  'data-reveal-duration': string;
}

export function revealAttrs(
  variant: RevealVariant,
  delayMs = 0,
  durationMs = 600,
): RevealDataAttributes {
  return {
    'data-reveal': variant,
    'data-reveal-delay': String(delayMs),
    'data-reveal-duration': String(durationMs),
  };
}
