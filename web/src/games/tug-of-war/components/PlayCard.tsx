import { CardIcon } from './CardIcon';
import { isSpecial } from '../game/rules';
import type { CardSymbol } from '../game/rules';
import { useGameI18n } from '../i18n';

interface PlayCardProps {
  card: CardSymbol;
  selected: boolean;
  disabled: boolean;
  onPick: () => void;
}

export function PlayCard({ card, selected, disabled, onPick }: PlayCardProps) {
  const { t } = useGameI18n();

  return (
    <button
      type="button"
      data-card={card}
      className={`card${isSpecial(card) ? ' special' : ''}${selected ? ' selected' : ''}`}
      onClick={onPick}
      disabled={disabled}
      aria-label={t('table.cardAria', { card })}
    >
      <span className="card-number" aria-hidden="true">
        {card}
      </span>
      <CardIcon card={card} />
    </button>
  );
}
