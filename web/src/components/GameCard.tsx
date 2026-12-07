import type { CSSProperties } from 'react';

import type { Game } from '../data/lobbyData';
import { StarIcon } from './Icons';

type GameCardProps = {
  game: Game;
  favorite: boolean;
  onOpen: (game: Game) => void;
  onToggleFavorite: (id: string) => void;
};

/**
 * One tile of the lobby grid (BA99 style): big thumbnail, NEW/HOT badge top-left,
 * favourite star top-right, the Bengali name and an "এখনই খেলুন" button.
 *
 * The thumbnail + name is one button and the star is a sibling (never nested), so
 * the markup stays valid and each control is keyboard-reachable on its own.
 */
export function GameCard({ game, favorite, onOpen, onToggleFavorite }: GameCardProps) {
  const locked = !game.active;
  const artStyle = {
    backgroundImage: game.color,
    '--lb-glow': game.glow ?? '#ffd76a',
  } as CSSProperties;

  return (
    <article className={`lb-card${locked ? ' lb-card--locked' : ''}`}>
      <button
        type="button"
        className="lb-card__main"
        onClick={() => onOpen(game)}
        aria-label={`${game.name} — ${locked ? 'শীঘ্রই আসছে' : 'খেলুন'}`}
      >
        <span className="lb-card__art" style={artStyle}>
          {game.image ? (
            <img
              className="lb-card__img"
              src={game.image}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          ) : (
            <span className="lb-card__emoji" aria-hidden="true">
              {game.icon}
            </span>
          )}
          <span className={`lb-card__badge lb-card__badge--${game.badge.toLowerCase()}`}>
            {game.badge}
          </span>
          {locked && (
            <span className="lb-card__lock" aria-hidden="true">
              🔒
            </span>
          )}
        </span>
        <span className="lb-card__name">{game.name}</span>
      </button>

      <button
        type="button"
        className="lb-card__star"
        aria-pressed={favorite}
        aria-label={favorite ? `${game.name} প্রিয় থেকে সরান` : `${game.name} প্রিয়তে যোগ করুন`}
        onClick={() => onToggleFavorite(game.id)}
      >
        <StarIcon className="icon" />
      </button>

      <button
        type="button"
        className="lb-card__play"
        aria-disabled={locked ? true : undefined}
        onClick={() => onOpen(game)}
      >
        {locked ? 'শীঘ্রই আসছে' : 'এখনই খেলুন'}
      </button>
    </article>
  );
}

export default GameCard;
