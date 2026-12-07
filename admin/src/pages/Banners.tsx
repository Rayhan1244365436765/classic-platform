import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { api, getApiErrorMessage } from '../api/client';
import type {
  Banner,
  BannerResponse,
  BannerStatus,
  BannersResponse,
} from '../api/types';

function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString();
}

export default function Banners() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [status, setStatus] = useState<BannerStatus>('active');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<BannersResponse>('/admin/banners');
      setBanners(data.banners ?? []);
      setError(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load banners.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      try {
        const { data } = await api.get<BannersResponse>('/admin/banners');
        if (cancelled) return;
        setBanners(data.banners ?? []);
        setError(null);
      } catch (requestError) {
        if (!cancelled) setError(getApiErrorMessage(requestError, 'Could not load banners.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadInitial();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      await api.post<BannerResponse>('/admin/banners', {
        imageUrl: imageUrl.trim(),
        linkUrl: linkUrl.trim(),
        sortOrder: sortOrder.trim(),
        status,
      });

      // Re-fetch so the new banner lands in its sorted position.
      await load();
      setNotice('Banner created.');
      setImageUrl('');
      setLinkUrl('');
      setSortOrder('0');
      setStatus('active');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not create the banner.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(banner: Banner) {
    if (!window.confirm('Delete this banner? It will disappear from the Lobby slider.')) {
      return;
    }

    setBusyId(banner.id);
    setError(null);
    setNotice(null);

    try {
      await api.delete(`/admin/banners/${banner.id}`);
      setBanners((previous) => previous.filter((entry) => entry.id !== banner.id));
      setNotice('Banner deleted.');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not delete the banner.'));
      // The row may already be gone (deleted elsewhere) — resync the list.
      void load();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Banners</h1>
          <p className="muted">Slides that auto-play at the top of the player Lobby</p>
        </div>
        <div className="row">
          <Link to="/" className="button button--ghost">
            Back to dashboard
          </Link>
        </div>
      </header>

      <main className="container">
        {error && <p className="error">{error}</p>}
        {notice && (
          <p role="status" className="notice">
            {notice}
          </p>
        )}

        <section className="panel">
          <div className="panel__head">
            <h2>Add a banner</h2>
          </div>

          <form className="promo-form" onSubmit={handleSubmit}>
            <label className="field promo-form__wide">
              <span>Image URL</span>
              <input
                type="text"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="https://example.com/banner.jpg"
                maxLength={2048}
                required
              />
              <small className="field__help">
                A wide image (about 1200×400) works best. Use a full https:// link or a /path on
                this site.
              </small>
            </label>

            <label className="field promo-form__wide">
              <span>Link URL (optional)</span>
              <input
                type="text"
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                placeholder="/promotions"
                maxLength={2048}
              />
              <small className="field__help">
                Where a click on the slide goes. Leave blank for a non-clickable slide.
              </small>
            </label>

            <label className="field">
              <span>Sort order</span>
              <input
                type="number"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                step={1}
              />
              <small className="field__help">Lower numbers come first.</small>
            </label>

            <label className="field">
              <span>Status</span>
              <select
                className="select"
                value={status}
                onChange={(event) => setStatus(event.target.value as BannerStatus)}
              >
                <option value="active">Active (shown in the Lobby)</option>
                <option value="inactive">Inactive (hidden draft)</option>
              </select>
            </label>

            <div className="promo-form__actions promo-form__wide">
              <button type="submit" className="button button--primary" disabled={submitting}>
                {submitting ? 'Creating…' : 'Create banner'}
              </button>
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2>All banners</h2>
            <span className="muted">{loading ? 'Loading…' : `${banners.length} total`}</span>
          </div>

          {banners.length === 0 ? (
            <p className="empty">
              {loading
                ? 'Loading banners…'
                : 'No banners yet — the Lobby shows its default gradient banner.'}
            </p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Preview</th>
                    <th>Link</th>
                    <th className="num">Order</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {banners.map((banner) => (
                    <tr key={banner.id}>
                      <td>
                        <img
                          className="banner-thumb"
                          src={banner.imageUrl}
                          alt="Banner preview"
                          loading="lazy"
                        />
                      </td>
                      <td>
                        {banner.linkUrl ? (
                          <span className="banner-link">{banner.linkUrl}</span>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td className="num">{banner.sortOrder}</td>
                      <td>
                        <span className={`badge badge--${banner.status}`}>{banner.status}</span>
                      </td>
                      <td>{formatDate(banner.createdAt)}</td>
                      <td>
                        <button
                          type="button"
                          className="button button--reject"
                          onClick={() => void handleDelete(banner)}
                          disabled={busyId === banner.id}
                        >
                          {busyId === banner.id ? 'Deleting…' : 'Delete'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
