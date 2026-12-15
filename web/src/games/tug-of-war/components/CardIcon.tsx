import type { CardSymbol } from '../game/rules';

/**
 * Card faces live as SVG files in the game's `assets` folder. They are inlined
 * (not loaded as `<img>`) so `currentColor` lets each card tint its own symbol
 * through CSS.
 */
const RAW = import.meta.glob('../assets/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export function CardIcon({ card }: { card: CardSymbol }) {
  const svg = RAW[`../assets/${card}.svg`];

  if (!svg) {
    return null;
  }

  return (
    <span className="card-symbol" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
  );
}
