import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, getApiErrorMessage } from '../api/client';
import type { LoginResponse } from '../api/types';
import { useAuth } from '../context/auth-context';

const COUNTRIES = [
  { code: '+880', flag: '🇧🇩' },
  { code: '+91', flag: '🇮🇳' },
  { code: '+92', flag: '🇵🇰' },
  { code: '+971', flag: '🇦🇪' },
  { code: '+1', flag: '🇺🇸' },
  { code: '+44', flag: '🇬🇧' },
];

export default function Login() {
  const [countryCode, setCountryCode] = useState('+880');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !password) {
      setError('ফোন নাম্বার এবং পাসওয়ার্ড দিন');
      return;
    }
    setLoading(true);
    setError('');
    try {
      // Users type local numbers like 01712345678; drop the leading 0 so +880 + 1712345678 is valid.
      const cleanPhone = phone.replace(/\D/g, '').replace(/^0/, '');
      const formattedPhone = `${countryCode}${cleanPhone}`;
      // AuthContext.login() expects the JWT + user returned by the API, not raw credentials.
      const { data } = await api.post<LoginResponse>('/auth/login', { phone: formattedPhone, password });
      login(data.token, data.user);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'লগইন ব্যর্থ হয়েছে'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-card-container">
        <div className="login-icon-wrapper">
          <div className="login-icon">🛡️</div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          
          <div className="input-group" style={{ display: 'flex', gap: '10px' }}>
            <select 
              value={countryCode} 
              onChange={(e) => setCountryCode(e.target.value)}
              className="custom-text-input"
              style={{ width: '90px', padding: '0 10px', cursor: 'pointer', background: '#e8e2cc', borderRadius: '8px', border: '2px solid #b69255', color: '#000', fontWeight: 'bold' }}
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.code}
                </option>
              ))}
            </select>

            <input
              type="tel"
              placeholder="ফোন নাম্বার"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="custom-text-input"
              style={{ flex: 1, background: '#e8e2cc', border: '2px solid #b69255', borderRadius: '8px' }}
            />
          </div>

          <div className="input-group password-group" style={{ display: 'flex', alignItems: 'center', background: '#e8e2cc', border: '2px solid #b69255', borderRadius: '8px', padding: '0 10px' }}>
            <span className="input-icon" style={{ marginRight: '8px' }}>🔒</span>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="পাসওয়ার্ড"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="custom-text-input"
              style={{ border: 'none', background: 'transparent', flex: 1, boxShadow: 'none' }}
            />
            <button type="button" className="eye-btn" onClick={() => setShowPassword(!showPassword)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>
              {showPassword ? '👁️' : '🙈'}
            </button>
          </div>

          {error && <p className="error-text" style={{ color: '#b30000', textAlign: 'center', fontWeight: 'bold' }}>{error}</p>}

          <div className="button-group" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            <button type="submit" className="btn-3d btn-gold" disabled={loading} style={{ padding: '15px', borderRadius: '12px', fontSize: '1.2rem', fontWeight: '800', background: 'linear-gradient(180deg, #ffd557 0%, #e6a100 100%)', color: '#4a2500', border: 'none', cursor: 'pointer', boxShadow: '0 6px 0 #b87d00' }}>
              {loading ? 'লোডিং...' : 'লগইন'}
            </button>
            <Link to="/register" className="btn-3d btn-green" style={{ display: 'block', textAlign: 'center', padding: '15px', borderRadius: '12px', fontSize: '1.2rem', fontWeight: '800', background: 'linear-gradient(180deg, #00f2ff 0%, #00a8cc 100%)', color: '#003a42', textDecoration: 'none', boxShadow: '0 6px 0 #006b82' }}>
              সাইন আপ
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}