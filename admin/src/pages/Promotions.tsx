import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { api, getApiErrorMessage } from '../api/client';
import type {
  Promotion,
  PromotionResponse,
  PromotionStatus,
  PromotionType,
  PromotionsResponse,
} from '../api/types';

const TYPE_OPTIONS: { value: PromotionType; label: string }[] = [
  { value: 'deposit_bonus', label: 'Deposit bonus' },
  { value: 'tournament', label: 'Tournament' },
  { value: 'cashback', label: 'Cashback' },
  { value: 'free_spins', label: 'Free spins' },
  { value: 'other', label: 'Other' },
];

function typeLabel(type: PromotionType): string {
  return TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString();
}

export default function Promotions() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<PromotionType>('deposit_bonus');
  const [bonusPercentage, setBonusPercentage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [status, setStatus] = useState<PromotionStatus>('active');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<PromotionsResponse>('/admin/promotions');
      setPromotions(data.promotions ?? []);
      setError(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load promotions.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      try {
        const { data } = await api.get<PromotionsResponse>('/admin/promotions');
        if (cancelled) return;
        setPromotions(data.promotions ?? []);
        setError(null);
      } catch (requestError) {
        if (!cancelled) setError(getApiErrorMessage(requestError, 'Could not load promotions.'));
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
      const { data } = await api.post<PromotionResponse>('/admin/promotions', {
        title: title.trim(),
        description: description.trim(),
        type,
        bonusPercentage: bonusPercentage.trim(),
        imageUrl: imageUrl.trim(),
        status,
      });

      setPromotions((previous) => [data.promotion, ...previous]);
      setNotice(`"${data.promotion.title}" created.`);
      setTitle('');
      setDescription('');
      setType('deposit_bonus');
      setBonusPercentage('');
      setImageUrl('');
      setStatus('active');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not create the promotion.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(promotion: Promotion) {
    if (!window.confirm(`Delete "${promotion.title}"? Players will no longer see it.`)) {
      return;
    }

    setBusyId(promotion.id);
    setError(null);
    setNotice(null);

    try {
      await api.delete(`/admin/promotions/${promotion.id}`);
      setPromotions((previous) => previous.filter((entry) => entry.id !== promotion.id));
      setNotice(`"${promotion.title}" deleted.`);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not delete the promotion.'));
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
          <h1>Promotions</h1>
          <p className="muted">Bonuses and tournaments shown to players on the Promotions page</p>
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
            <h2>Add a promotion</h2>
          </div>

          <form className="promo-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Title</span>
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="100% First Deposit Bonus"
                maxLength={120}
                required
              />
            </label>

            <label className="field">
              <span>Type</span>
              <select
                className="select"
                value={type}
                onChange={(event) => setType(event.target.value as PromotionType)}
              >
                {TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="field promo-form__wide">
              <span>Description</span>
              <textarea
                className="textarea promo-form__textarea"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Double your first deposit up to ৳5,000."
                rows={3}
                maxLength={1000}
                required
              />
            </label>

            <label className="field">
              <span>Bonus % (optional)</span>
              <input
                type="number"
                value={bonusPercentage}
                onChange={(event) => setBonusPercentage(event.target.value)}
                placeholder="100"
                min={0.01}
                max={1000}
                step="any"
              />
            </label>

            <label className="field">
              <span>Status</span>
              <select
                className="select"
                value={status}
                onChange={(event) => setStatus(event.target.value as PromotionStatus)}
              >
                <option value="active">Active (visible to players)</option>
                <option value="inactive">Inactive (hidden draft)</option>
              </select>
            </label>

            <label className="field promo-form__wide">
              <span>Image URL (optional)</span>
              <input
                type="url"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="https://example.com/banner.jpg"
                maxLength={2048}
              />
              <small className="field__help">
                A wide banner works best. Leave blank to use the type&apos;s default gradient.
              </small>
            </label>

            <div className="promo-form__actions promo-form__wide">
              <button type="submit" className="button button--primary" disabled={submitting}>
                {submitting ? 'Creating…' : 'Create promotion'}
              </button>
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2>All promotions</h2>
            <span className="muted">{loading ? 'Loading…' : `${promotions.length} total`}</span>
          </div>

          {promotions.length === 0 ? (
            <p className="empty">{loading ? 'Loading promotions…' : 'No promotions yet.'}</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Type</th>
                    <th className="num">Bonus</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {promotions.map((promotion) => (
                    <tr key={promotion.id}>
                      <td>
                        <strong>{promotion.title}</strong>
                        <div className="muted promo-list__desc">{promotion.description}</div>
                      </td>
                      <td>{typeLabel(promotion.type)}</td>
                      <td className="num">
                        {promotion.bonusPercentage === null ? '—' : `${promotion.bonusPercentage}%`}
                      </td>
                      <td>
                        <span className={`badge badge--${promotion.status}`}>{promotion.status}</span>
                      </td>
                      <td>{formatDate(promotion.createdAt)}</td>
                      <td>
                        <button
                          type="button"
                          className="button button--reject"
                          onClick={() => void handleDelete(promotion)}
                          disabled={busyId === promotion.id}
                        >
                          {busyId === promotion.id ? 'Deleting…' : 'Delete'}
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
