import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';

import { api, getApiErrorMessage } from '../api/client';
import type {
  ApiErrorBody,
  BalanceResponse,
  Banner,
  BannersResponse,
  PaymentResponse,
} from '../api/types';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CrownIcon,
  GiftIcon,
  HeadsetIcon,
  HomeIcon,
  PhoneDownloadIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
} from '../components/Icons';
import { BannerSlider } from '../components/BannerSlider';
import { FloatingSupport } from '../components/FloatingSupport';
import { GameCard } from '../components/GameCard';
import { Modal } from '../components/Modal';
import { SoundToggle } from '../components/SoundToggle';
import { useAuth } from '../context/auth-context';
import { GAMES, NAV_ITEMS, SECTION_TITLES, type Game, type NavKey } from '../data/lobbyData';
import { playSound } from '../utils/sound';

async function fetchBalance(): Promise<number> {
  const { data } = await api.get<BalanceResponse>('/wallet/balance');
  return data.balance;
}

const FAVORITES_KEY = 'lobby:favorites';

/** Game ids the player starred; unreadable storage just means "no favourites". */
function readFavorites(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === 'string')
      : [];
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Withdraw (Bangla) — mirrors backend/src/modules/payment/payment.schema.ts
// ---------------------------------------------------------------------------

type WithdrawMethod = 'bkash' | 'nagad';

const WITHDRAW_METHODS: { value: WithdrawMethod; label: string }[] = [
  { value: 'bkash', label: 'বিকাশ' },
  { value: 'nagad', label: 'নগদ' },
];

/** Bangladeshi mobile number in local form: 01[3-9] + 8 digits. */
const BD_MOBILE = /^01[3-9]\d{8}$/;

const BANGLA_DIGITS = '০১২৩৪৫৬৭৮৯';

/** "+880 1712-345678" / "০১৭১২৩৪৫৬৭৮" → "01712345678". */
function cleanPhone(value: string): string {
  return value
    .replace(/[০-৯]/g, (digit) => String(BANGLA_DIGITS.indexOf(digit)))
    .replace(/[\s-]/g, '')
    .replace(/^\+?88(?=01)/, '');
}

/** Shows the player's Bangla messages; turns known English API errors into Bangla. */
function withdrawErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) {
    return 'উইথড্র অনুরোধ পাঠানো যায়নি। আবার চেষ্টা করুন।';
  }

  if (!error.response) {
    return 'সার্ভারের সাথে সংযোগ করা যাচ্ছে না। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।';
  }

  const body = error.response.data as ApiErrorBody | undefined;
  const code = body?.error?.code;
  const message = body?.error?.message ?? '';

  if (code === 'INSUFFICIENT_FUNDS') {
    return 'আপনার ব্যালেন্স যথেষ্ট নয়।';
  }
  if (code === 'VALIDATION_ERROR' && /[\u0980-\u09FF]/.test(message)) {
    return message;
  }
  if (error.response.status === 401) {
    return 'আপনার সেশন শেষ হয়ে গেছে। আবার লগইন করুন।';
  }

  return 'উইথড্র অনুরোধ পাঠানো যায়নি। আবার চেষ্টা করুন।';
}

/** 12 → "১২" (the game count under the section heading). */
function toBangla(value: number): string {
  return String(value).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)] ?? digit);
}

export default function Lobby() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [balance, setBalance] = useState<number | null>(null);
  const [balanceError, setBalanceError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [favorites, setFavorites] = useState<string[]>(readFavorites);

  const [activeNav, setActiveNav] = useState<NavKey>('home');
  // The Profile page links here with ?cashier=1 to open the withdraw modal.
  const [cashierOpen, setCashierOpen] = useState(
    () => isAuthenticated && new URLSearchParams(window.location.search).get('cashier') === '1',
  );
  const [amount, setAmount] = useState('10');
  const [withdrawMethod, setWithdrawMethod] = useState<WithdrawMethod>('bkash');
  const [receiverNumber, setReceiverNumber] = useState('');
  const [busy, setBusy] = useState(false);
  const [cashierError, setCashierError] = useState<string | null>(null);

  // The lobby is public, so only a signed-in player has a wallet to read
  // (an anonymous /wallet/balance call would 401 and bounce them to the login page).
  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let cancelled = false;

    async function loadBalance() {
      try {
        const value = await fetchBalance();
        if (!cancelled) {
          setBalance(value);
          setBalanceError(null);
        }
      } catch (requestError) {
        if (!cancelled) {
          setBalanceError(getApiErrorMessage(requestError, 'Could not load your balance.'));
        }
      }
    }

    void loadBalance();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  // Operator-managed slider banners. Any failure (or an empty list) simply leaves the
  // static gradient banner in place — the lobby must never break over marketing content.
  useEffect(() => {
    let cancelled = false;

    async function loadBanners() {
      try {
        const { data } = await api.get<BannersResponse>('/banners');
        if (!cancelled) {
          setBanners(data.banners ?? []);
        }
      } catch {
        // Keep the fallback banner.
      }
    }

    void loadBanners();

    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-dismiss toasts.
  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const refreshBalance = useCallback(async () => {
    try {
      setBalance(await fetchBalance());
      setBalanceError(null);
    } catch (requestError) {
      setBalanceError(getApiErrorMessage(requestError, 'Could not load your balance.'));
    }
  }, []);

  const visibleGames = useMemo(() => {
    if (activeNav === 'slots') {
      return GAMES.filter((game) => game.category === 'slot');
    }
    if (activeNav === 'live') {
      return GAMES.filter((game) => game.category === 'live');
    }
    return GAMES;
  }, [activeNav]);

  function selectNav(key: NavKey) {
    if (key === 'promotions') {
      navigate('/promotions');
      return;
    }

    setActiveNav(key);

    if (key === 'sports') {
      setToast('স্পোর্টস বেটিং শীঘ্রই আসছে');
    }
  }

  function openGame(game: Game) {
    playSound('click');

    if (game.active && game.path) {
      navigate(game.path);
      return;
    }

    setToast(`${game.name} — শীঘ্রই আসছে`);
  }

  function toggleFavorite(id: string) {
    const next = favorites.includes(id)
      ? favorites.filter((entry) => entry !== id)
      : [...favorites, id];

    setFavorites(next);

    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    } catch {
      // Private mode / full storage: the star still works for this visit.
    }
  }

  function openWithdraw() {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setCashierOpen(true);
  }

  /** Withdrawals only — deposits have their own page (/deposit) with bKash/Nagad details. */
  async function performWithdraw() {
    setCashierError(null);

    const value = Number(amount);
    const receiver = cleanPhone(receiverNumber);

    if (!Number.isFinite(value) || value <= 0) {
      setCashierError('পরিমাণ ০ টাকার বেশি হতে হবে।');
      return;
    }
    if (value < 500) {
      setCashierError('সর্বনিম্ন উইথড্র ৫০০ টাকা');
      return;
    }
    if (balance !== null && value > balance) {
      setCashierError('আপনার ব্যালেন্স যথেষ্ট নয়।');
      return;
    }
    if (!BD_MOBILE.test(receiver)) {
      setCashierError('সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন 01712345678)।');
      return;
    }

    setBusy(true);

    try {
      await api.post<PaymentResponse>('/payment/withdraw', {
        amount: value,
        paymentMethod: withdrawMethod,
        receiverNumber: receiver,
      });
      setCashierOpen(false);
      setReceiverNumber('');
      setToast('উইথড্র অনুরোধ জমা হয়েছে — অ্যাডমিনের অনুমোদনের অপেক্ষায়');
      await refreshBalance();
    } catch (requestError) {
      setCashierError(withdrawErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  function handleWithdraw(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void performWithdraw();
  }

  const balanceLabel = balance === null ? '···' : `৳${balance.toFixed(2)}`;
  const showEmptyState = activeNav === 'sports';

  const quickActions = [
    { key: 'deposit', label: 'ডিপোজিট', Icon: ArrowDownIcon, onClick: () => navigate('/deposit') },
    { key: 'withdraw', label: 'উত্তোলন', Icon: ArrowUpIcon, onClick: openWithdraw },
    { key: 'vip', label: 'ভিআইপি', Icon: CrownIcon, onClick: () => setToast('ভিআইপি ক্লাব — শীঘ্রই আসছে') },
    { key: 'service', label: 'গ্রাহক সেবা', Icon: HeadsetIcon, onClick: () => navigate('/support') },
    { key: 'app', label: 'অ্যাপ ডাউনলোড', Icon: PhoneDownloadIcon, onClick: () => navigate('/app-download') },
  ];

  const bottomLinks = [
    { key: 'home', label: 'হোম', Icon: HomeIcon, active: true, onClick: () => selectNav('home') },
    { key: 'promotions', label: 'প্রমোশন', Icon: GiftIcon, active: false, onClick: () => navigate('/promotions') },
    { key: 'invite', label: 'আমন্ত্রণ', Icon: UsersIcon, active: false, onClick: () => navigate('/invite') },
    { key: 'member', label: 'সদস্য', Icon: UserIcon, active: false, onClick: () => navigate('/profile') },
  ];

  return (
    <div className="lb">
      <header className="lb-header">
        <Link to="/" className="lb-header__brand" aria-label="Home">
          <img src="/logo.png" alt="Casino Logo" />
        </Link>

        <div className="lb-header__right">
          {isAuthenticated ? (
            <>
              <SoundToggle />
              <span
                className={`balance-pill${balanceError ? ' balance-pill--error' : ''}`}
                title={balanceError ?? 'ব্যালেন্স'}
              >
                <WalletIcon className="icon icon--sm" />
                {balanceLabel}
              </span>
              <Link to="/profile" className="lb-avatar" aria-label="সদস্য">
                <UserIcon className="icon" />
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="lb-auth lb-auth--login">
                লগইন
              </Link>
              <Link to="/register" className="lb-auth lb-auth--register">
                নিবন্ধন
              </Link>
            </>
          )}
        </div>
      </header>

      <div className="lb-top">
          {banners.length > 0 ? (
            <BannerSlider
              banners={banners}
              claimLabel="বোনাস নিন"
              onClaim={() => navigate('/promotions')}
            />
          ) : (
            <section className="lobby-banner" aria-label="বিশেষ অফার">
              <div className="lobby-banner__copy">
                <span className="lobby-banner__eyebrow">এক্সক্লুসিভ অফার</span>
                <p className="lobby-banner__title">
                  বোনাস ও পুরস্কার <em>প্রতিদিন</em>
                </p>
                <p className="lobby-banner__text">
                  দৈনিক প্রমোশন, ক্যাশব্যাক ও টুর্নামেন্টে ব্যালেন্স বাড়ান।
                </p>
                <button
                  type="button"
                  className="lobby-banner__cta"
                  onClick={() => navigate('/promotions')}
                >
                  <GiftIcon className="icon icon--sm" />
                  বোনাস নিন
                </button>
              </div>
              <div className="lobby-banner__art" aria-hidden="true">
                <span className="lobby-banner__coin lobby-banner__coin--a">💰</span>
                <span className="lobby-banner__coin lobby-banner__coin--b">💎</span>
                <span className="lobby-banner__coin lobby-banner__coin--c">🎰</span>
              </div>
            </section>
          )}

          <section className="lb-actions" aria-label="দ্রুত অ্যাকশন">
            <p className="lb-actions__notice">
              <span aria-hidden="true">🔊</span>
              দ্রুত ডিপোজিট ও উত্তোলন — ২৪/৭ গ্রাহক সেবা
            </p>
            <div className="lb-actions__row">
              {quickActions.map(({ key, label, Icon, onClick }) => (
                <button key={key} type="button" className="lb-action" onClick={onClick}>
                  <span className="lb-action__icon">
                    <Icon className="icon" />
                  </span>
                  <span className="lb-action__label">{label}</span>
                </button>
              ))}
            </div>
          </section>
      </div>

      <div className="lb-body">
        <aside className="lb-side">
          <nav className="lb-side__nav" aria-label="গেম ক্যাটাগরি">
            {NAV_ITEMS.map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                className={`lb-side__item${activeNav === key ? ' lb-side__item--active' : ''}`}
                onClick={() => selectNav(key)}
                aria-current={activeNav === key ? 'page' : undefined}
              >
                <span className="lb-side__icon">
                  <Icon className="icon" />
                </span>
                <span className="lb-side__label">{label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="lb-main">
          <div className="lb-section">
            <h1 className="lb-section__title">{SECTION_TITLES[activeNav]}</h1>
            {!showEmptyState && (
              <span className="lb-section__count">{toBangla(visibleGames.length)}টি গেম</span>
            )}
          </div>

          {showEmptyState ? (
            <div className="lobby__empty">
              <span aria-hidden="true">🏟️</span>
              <p>স্পোর্টস বেটিং শীঘ্রই আসছে।</p>
            </div>
          ) : (
            <div className="lb-grid">
              {visibleGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  favorite={favorites.includes(game.id)}
                  onOpen={openGame}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <FloatingSupport />

      <nav className="lobby__bottomnav" aria-label="নিচের মেনু">
        {bottomLinks.map(({ key, label, Icon, active, onClick }) => (
          <button
            key={key}
            type="button"
            className={`bottom-link${active ? ' bottom-link--active' : ''}`}
            onClick={onClick}
          >
            <Icon className="icon" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}

      {cashierOpen && (
        <Modal title="টাকা উত্তোলন" closeLabel="বন্ধ করুন" onClose={() => setCashierOpen(false)}>
          <form className="cashier-form" onSubmit={handleWithdraw} noValidate>
            <div className="field" role="radiogroup" aria-labelledby="withdraw-method-label">
              <span id="withdraw-method-label">পেমেন্ট মাধ্যম (বিকাশ নাকি নগদ)</span>
              <div className="cashier-methods">
                {WITHDRAW_METHODS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={withdrawMethod === option.value}
                    className={`cashier-method cashier-method--${option.value}${
                      withdrawMethod === option.value ? ' cashier-method--active' : ''
                    }`}
                    onClick={() => setWithdrawMethod(option.value)}
                    disabled={busy}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="field">
              <span>
                যে নম্বরে টাকা নেবেন ({withdrawMethod === 'bkash' ? 'বিকাশ' : 'নগদ'} নম্বর)
              </span>
              <input
                type="tel"
                inputMode="numeric"
                value={receiverNumber}
                onChange={(event) => setReceiverNumber(event.target.value)}
                placeholder="01XXXXXXXXX"
                autoComplete="tel"
                maxLength={20}
                disabled={busy}
                autoFocus
              />
            </label>

            <label className="field">
              <span>পরিমাণ (৳)</span>
              <input
                type="number"
                inputMode="decimal"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                min={500}
                step="any"
                placeholder="যেমন 100"
                disabled={busy}
              />
            </label>

            <div className="row">
              <button type="submit" className="button-primary" disabled={busy}>
                <ArrowUpIcon className="icon icon--sm" />
                {busy ? 'পাঠানো হচ্ছে…' : 'উত্তোলনের অনুরোধ করুন'}
              </button>
            </div>

            {cashierError && (
              <p className="error" role="alert">
                {cashierError}
              </p>
            )}
            <p className="hint">
              অনুরোধটি একজন অপারেটর যাচাই করবেন। টাকা সাথে সাথে আপনার ব্যালেন্স থেকে কেটে নেওয়া হয়
              এবং অনুরোধ বাতিল হলে ফেরত দেওয়া হয়।
            </p>
          </form>
        </Modal>
      )}
    </div>
  );
}


