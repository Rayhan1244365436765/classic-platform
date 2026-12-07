import { useEffect, useRef, useState, type MouseEvent, type TouchEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import type { Banner } from '../api/types';
import { GiftIcon } from './Icons';

/** Time each slide stays on screen before the next one slides in. */
const SLIDE_INTERVAL_MS = 2000;
/** Horizontal finger travel (px) that counts as a swipe rather than a tap. */
const SWIPE_THRESHOLD_PX = 40;

/** Site-relative paths ("/promotions") use the router; everything else is a normal link. */
function isInternal(url: string): boolean {
  return url.startsWith('/') && !url.startsWith('//');
}

type BannerSliderProps = {
  banners: Banner[];
  /** Label of the gold call-to-action button laid over the slides. */
  claimLabel: string;
  onClaim: () => void;
};

/**
 * Lobby hero: auto-sliding banners with dots.
 *
 * - Slides every 2 s; pauses while the pointer hovers or a slide has focus.
 * - Clicking a dot (or swiping on touch screens) jumps to a slide and restarts the timer.
 * - A slide with a link is clickable; one without is just an image.
 */
export function BannerSlider({ banners, claimLabel, onClaim }: BannerSliderProps) {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = banners.length;
  // The list can shrink after a refetch; never point past its end.
  const active = count > 0 ? index % count : 0;

  // A fresh timeout per slide: manual navigation naturally restarts the 2 s countdown.
  useEffect(() => {
    if (count < 2 || paused) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIndex((active + 1) % count);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [active, count, paused]);

  function go(target: number) {
    setIndex(((target % count) + count) % count);
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStartX.current;
    const end = event.changedTouches[0]?.clientX;
    touchStartX.current = null;

    if (start === null || end === undefined || count < 2) {
      return;
    }

    const delta = end - start;
    if (Math.abs(delta) >= SWIPE_THRESHOLD_PX) {
      go(active + (delta < 0 ? 1 : -1));
    }
  }

  function handleLinkClick(event: MouseEvent<HTMLAnchorElement>, url: string) {
    if (isInternal(url)) {
      event.preventDefault();
      navigate(url);
    }
  }

  if (count === 0) {
    return null;
  }

  return (
    <section
      className="banner-slider"
      aria-roledescription="carousel"
      aria-label="Featured promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        className="banner-slider__viewport"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="banner-slider__track"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {banners.map((banner, position) => {
            const image = (
              <img
                className="banner-slider__img"
                src={banner.imageUrl}
                alt={`Promotion ${position + 1} of ${count}`}
                draggable={false}
                loading={position === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            );

            return (
              <div
                key={banner.id}
                className="banner-slider__slide"
                role="group"
                aria-roledescription="slide"
                aria-label={`${position + 1} of ${count}`}
                aria-hidden={position === active ? undefined : true}
              >
                {banner.linkUrl ? (
                  <a
                    className="banner-slider__link"
                    href={banner.linkUrl}
                    target={isInternal(banner.linkUrl) ? undefined : '_blank'}
                    rel={isInternal(banner.linkUrl) ? undefined : 'noopener noreferrer'}
                    tabIndex={position === active ? 0 : -1}
                    onClick={(event) => handleLinkClick(event, banner.linkUrl as string)}
                  >
                    {image}
                  </a>
                ) : (
                  image
                )}
              </div>
            );
          })}
        </div>

        <div className="banner-slider__shade" aria-hidden="true" />
      </div>

      <button type="button" className="banner-slider__claim" onClick={onClaim}>
        <GiftIcon className="icon icon--sm" />
        {claimLabel}
      </button>

      {count > 1 && (
        <div className="banner-slider__dots" role="tablist" aria-label="Choose a slide">
          {banners.map((banner, position) => (
            <button
              key={banner.id}
              type="button"
              role="tab"
              aria-selected={position === active}
              aria-label={`Go to slide ${position + 1}`}
              className={`banner-slider__dot${position === active ? ' banner-slider__dot--active' : ''}`}
              onClick={() => go(position)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default BannerSlider;
