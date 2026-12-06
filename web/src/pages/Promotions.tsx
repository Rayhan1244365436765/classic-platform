import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';

import { api, getApiErrorMessage } from '../api/client';
import type { Promotion, PromotionType, PromotionsResponse } from '../api/types';
import { ArrowLeftIcon } from '../components/Icons';

const TYPE_META: Record<PromotionType, { label: string; icon: string }> = {
  deposit_bonus: { label: 'Deposit Bonus', icon: '💰' },
  tournament: { label: 'Tournament', icon: '🏆' },
  cashback: { label: 'Cashback', icon: '💸' },
  free_spins: { label: 'Free Spins', icon: '🎰' },
  other: { label: 'Special Offer', icon: '🎁' },
};

/**
 * The banner image is passed to CSS as a variable. JSON.stringify quotes (and
 * escapes) the URL so a stray quote or bracket cannot break out of `url(...)`.
 * If the image fails to load, the type gradient underneath simply shows through.
 */
function bannerStyle(promotion: Promotion): CSSProperties | undefined {
  if (!promotion.imageUrl) {
    return undefined;
  }

  return { '--promo-image': `url(${JSON.stringify(promotion.imageUrl)})` } as CSSProperties;
}

export default function Promotions() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPromotions() {
      try {
        const { data } = await api.get<PromotionsResponse>('/promotions');
        if (cancelled) return;
        setPromotions(data.promotions ?? []);
      } catch (requestError) {
        if (!cancelled) setError(getApiErrorMessage(requestError, 'Could not load promotions.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadPromotions();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="pg promo">
      <header className="pg__top">
        <Link to="/" className="pg__back" aria-label="Back to the lobby">
          <ArrowLeftIcon className="icon icon--sm" />
          <span>Lobby</span>
        </Link>
        <h1 className="pg__title">Promotions</h1>
      </header>

      <main className="promo__main">
        <div className="promo__intro">
          <h2>Bonuses &amp; Offers</h2>
          <p>Boost your balance with the latest promotions.</p>
        </div>

        {error && <p className="error">{error}</p>}

        {loading ? (
          <p className="promo__state">Loading promotions…</p>
        ) : promotions.length === 0 && !error ? (
          <div className="promo__empty">
            <span aria-hidden="true">🎁</span>
            <p>No active promotions right now. Check back later!</p>
            <Link to="/" className="promo__empty-link">
              Back to the lobby
            </Link>
          </div>
        ) : (
          <div className="promo__grid">
            {promotions.map((promotion) => {
              const meta = TYPE_META[promotion.type] ?? TYPE_META.other;

              return (
                <article
                  key={promotion.id}
                  className={`promo-card promo-card--${promotion.type}${promotion.imageUrl ? ' promo-card--image' : ''}`}
                  style={bannerStyle(promotion)}
                >
                  <div className="promo-card__body">
                    <span className="promo-card__tag">
                      <span aria-hidden="true">{meta.icon}</span> {meta.label}
                    </span>

                    {promotion.bonusPercentage !== null && (
                      <p className="promo-card__bonus">+{promotion.bonusPercentage}%</p>
                    )}

                    <h3 className="promo-card__title">{promotion.title}</h3>
                    <p className="promo-card__desc">{promotion.description}</p>

                    <Link to="/deposit" className="promo-card__cta">
                      Claim Now
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
