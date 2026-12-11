import { useEffect, useId, useRef, useState } from 'react';
import BrandMark from '../components/BrandMark.jsx';
import { signIn, signUp } from '../auth/demoAuth.js';
import {
  validateConfirmPassword,
  validateDemoIdentifier,
  validateEmail,
  validateFullName,
  validateIdentifier,
  validateNewPassword,
  validatePassword,
} from '../auth/validation.js';
import astrologerImg from '../assets/astrologer.webp';
import familyImg from '../assets/family-temple.webp';
import './LoginPage.css';

const ROLES = [
  { id: 'admin', label: 'Platform Admin' },
  { id: 'user', label: 'User' },
  { id: 'astrologer', label: 'Astrologer' },
];

const FIELDS = {
  signin: {
    identifier: (v, role) => (role === 'user' || role === 'astrologer' ? validateDemoIdentifier(v.identifier) : validateIdentifier(v.identifier)),
    password: (v) => validatePassword(v.password),
  },
  signup: {
    fullName: (v) => validateFullName(v.fullName),
    email: (v) => validateEmail(v.email),
    newPassword: (v) => validateNewPassword(v.newPassword),
    confirmPassword: (v) => validateConfirmPassword(v.confirmPassword, v.newPassword),
  },
};

// Login page theme: remembered on this device; first visit follows the system setting.
const THEME_KEY = 'ac-login-theme';
const initialTheme = () => {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'light' || t === 'dark') return t;
  } catch (e) { /* storage unavailable */ }
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const EMPTY_VALUES = {
  identifier: '',
  password: '',
  fullName: '',
  email: '',
  newPassword: '',
  confirmPassword: '',
};

export default function LoginPage({ onAuthenticated, busyOverride }) {
  const [role, setRole] = useState('admin');
  const [mode, setMode] = useState('signin');
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(false);
  const [theme, setTheme] = useState(initialTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* storage unavailable */ }
  }, [theme]);
  // Phone number + OTP sign-in (demo: the code is shown on screen; no SMS is sent)
  const [otp, setOtp] = useState(null); // null | { phone, code, sent, entered, error, left }
  const isBusy = busyOverride || busy;

  const tabRefs = useRef([]);
  const uid = useId();
  const formId = `${uid}-form`;
  const fieldId = (name) => `${uid}-${name}`;

  function resetForm() {
    setErrors({});
    setTouched({});
    setNotice(null);
    setShowPassword(false);
  }

  function selectRole(nextRole) {
    setRole(nextRole);
    resetForm();
  }

  function selectMode(nextMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    resetForm();
  }

  function onTabKeyDown(event, index) {
    const last = ROLES.length - 1;
    let next = null;
    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = last;
    if (next === null) return;
    event.preventDefault();
    selectRole(ROLES[next].id);
    tabRefs.current[next]?.focus();
  }

  function onChange(name, value) {
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    setNotice(null);
    const rules = FIELDS[mode];
    setErrors((e) => {
      const updated = { ...e };
      if (touched[name]) updated[name] = rules[name](nextValues, role);
      if (name === 'newPassword' && touched.confirmPassword) {
        updated.confirmPassword = rules.confirmPassword(nextValues, role);
      }
      return updated;
    });
  }

  function onBlur(name) {
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((e) => ({ ...e, [name]: FIELDS[mode][name](values, role) }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (isBusy) return;
    const rules = FIELDS[mode];
    const next = {};
    for (const name of Object.keys(rules)) next[name] = rules[name](values, role);
    setErrors(next);
    setTouched(Object.fromEntries(Object.keys(rules).map((n) => [n, true])));
    const firstInvalid = Object.keys(rules).find((n) => next[n]);
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus();
      setNotice(null);
      return;
    }

    setBusy(true);
    const result =
      mode === 'signup'
        ? await signUp({
            role,
            fullName: values.fullName,
            email: values.email,
            password: values.newPassword,
          })
        : await signIn({ role, identifier: values.identifier, password: values.password });
    setBusy(false);

    if (!result.ok) {
      setNotice({ tone: 'error', text: result.error });
      return;
    }
    onAuthenticated?.(result.session);
  }

  function onForgotPassword() {
    setNotice({ tone: 'info', text: 'Password reset is not available yet. Please contact AstroConnect support.' });
  }

  function onSocial(provider) {
    setOtp(null);
    setNotice({
      tone: 'info',
      text: `${provider} sign-in is not available yet. Please sign in with your email or phone number.`,
    });
  }

  function openPhone() {
    setNotice(null);
    setOtp({ phone: '', code: '', sent: false, entered: '', error: '' });
  }

  function sendOtp() {
    const digits = otp.phone.replace(/\D/g, '');
    if (digits.length !== 10) {
      setOtp({ ...otp, error: 'Enter a valid 10-digit mobile number.' });
      return;
    }
    setOtp({ ...otp, sent: true, code: '123456', entered: '', error: '' });
    setNotice({ tone: 'info', text: 'Demo: no SMS is sent. Your code is 123456.' });
  }

  function verifyOtp() {
    if (!/^\d{6}$/.test(otp.entered)) {
      setOtp({ ...otp, error: 'Enter the 6-digit code.' });
      return;
    }
    if (otp.entered !== otp.code) {
      setOtp({ ...otp, error: 'That code is not correct. Try again.' });
      return;
    }
    setOtp({ ...otp, error: '' });
    setNotice({
      tone: 'info',
      text: 'Phone number verified. Phone sign-in is not connected to demo accounts yet, so please sign in with your email and password.',
    });
  }

  function renderField({ name, label, type = 'text', autoComplete, extra }) {
    const id = fieldId(name);
    const error = errors[name];
    const isPassword = type === 'password';
    const input = (
      <input
        id={id}
        name={name}
        type={isPassword && showPassword ? 'text' : type}
        autoComplete={autoComplete}
        className={`field__input${error ? ' has-error' : ''}`}
        value={values[name]}
        onChange={(e) => onChange(name, e.target.value)}
        onBlur={() => onBlur(name)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
    );
    return (
      <div className="field" key={`${mode}-${name}`}>
        <div className="field__row">
          <label htmlFor={id} className="field__label">
            {label}
          </label>
          {extra}
        </div>
        {isPassword ? (
          <div className="field__password">
            {input}
            <button
              type="button"
              className="field__toggle"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
            >
              <EyeIcon off={showPassword} />
            </button>
          </div>
        ) : (
          input
        )}
        {error && (
          <p id={`${id}-error`} className="field__error">
            {error}
          </p>
        )}
      </div>
    );
  }

  const isSignUp = mode === 'signup';

  return (
    <main className="login">
      <aside className="login__art" aria-hidden="true">
        <LoginCarousel />
        <div className="login__art-brand"><BrandMark /></div>
      </aside>

      <div className="login__side">
      <button
        type="button"
        className="login__theme"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
      >
        {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      </button>
      <section className="login__panel" aria-labelledby={`${uid}-title`}>
        <h1 id={`${uid}-title`} className="login__title">
          {isSignUp ? 'Create your account' : 'Welcome Back'}
        </h1>
        <p className="login__sub">
          {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
          <button type="button" className="link-button" onClick={() => selectMode(isSignUp ? 'signin' : 'signup')}>
            {isSignUp ? 'Sign in' : 'Sign up'}
          </button>
        </p>

        <div className="role-tabs" role="tablist" aria-label="Choose your role">
          {ROLES.map((r, i) => {
            const selected = r.id === role;
            return (
              <button
                key={r.id}
                ref={(el) => (tabRefs.current[i] = el)}
                type="button"
                role="tab"
                id={`${uid}-tab-${r.id}`}
                aria-selected={selected}
                aria-controls={formId}
                tabIndex={selected ? 0 : -1}
                className={`role-tabs__tab${selected ? ' is-selected' : ''}`}
                onClick={() => selectRole(r.id)}
                onKeyDown={(e) => onTabKeyDown(e, i)}
              >
                {r.label}
              </button>
            );
          })}
        </div>

        {otp ? (
          <div className="login__form otp" id={formId} role="tabpanel" aria-labelledby={`${uid}-tab-${role}`}>
            <div className="field">
              <label htmlFor={fieldId('phone')} className="field__label">Mobile number</label>
              <div className="otp__phone">
                <span className="otp__cc">+91</span>
                <input
                  id={fieldId('phone')}
                  className={`field__input${otp.error && !otp.sent ? ' has-error' : ''}`}
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  value={otp.phone}
                  disabled={otp.sent}
                  onChange={(e) => setOtp({ ...otp, phone: e.target.value.replace(/\D/g, ''), error: '' })}
                />
              </div>
            </div>
            {otp.sent ? (
              <div className="field">
                <div className="field__row">
                  <label htmlFor={fieldId('otp')} className="field__label">Enter the 6-digit code</label>
                  <button type="button" className="link-button" onClick={() => setOtp({ ...otp, sent: false, entered: '', error: '' })}>Change number</button>
                </div>
                <input
                  id={fieldId('otp')}
                  className={`field__input otp__code${otp.error ? ' has-error' : ''}`}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otp.entered}
                  onChange={(e) => setOtp({ ...otp, entered: e.target.value.replace(/\D/g, ''), error: '' })}
                />
              </div>
            ) : null}
            {otp.error ? <p className="field__error">{otp.error}</p> : null}
            <button type="button" className="btn btn--primary" onClick={otp.sent ? verifyOtp : sendOtp}>
              {otp.sent ? 'Verify & Sign In' : 'Send OTP'}
            </button>
            {otp.sent ? <button type="button" className="link-button otp__resend" onClick={sendOtp}>Resend code</button> : null}
            <button type="button" className="link-button otp__back" onClick={() => { setOtp(null); setNotice(null); }}>
              ← Use email and password instead
            </button>
            <p className={`login__notice${notice ? ` is-${notice.tone}` : ''}`} role="status" aria-live="polite">
              {notice ? notice.text : ''}
            </p>
          </div>
        ) : (
        <form
          id={formId}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${role}`}
          className="login__form"
          noValidate
          onSubmit={onSubmit}
        >
          {isSignUp ? (
            <>
              {renderField({ name: 'fullName', label: 'Full Name', autoComplete: 'name' })}
              {renderField({
                name: 'email',
                label: 'Email Address',
                type: 'email',
                autoComplete: 'email',
              })}
              {renderField({
                name: 'newPassword',
                label: 'Create Password',
                type: 'password',
                autoComplete: 'new-password',
              })}
              {renderField({
                name: 'confirmPassword',
                label: 'Confirm Password',
                type: 'password',
                autoComplete: 'new-password',
              })}
            </>
          ) : (
            <>
              {renderField({
                name: 'identifier',
                label: 'Email or phone number',
                autoComplete: 'username',
              })}
              {renderField({
                name: 'password',
                label: 'Password',
                type: 'password',
                autoComplete: 'current-password',
              })}
              <div className="login__row">
                <label className="login__remember">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  <span>Remember me</span>
                </label>
                <button type="button" className="link-button" onClick={onForgotPassword}>
                  Forgot password?
                </button>
              </div>
            </>
          )}

          <button type="submit" className="btn btn--primary" disabled={isBusy}>
            {isSignUp ? 'Create Account' : 'Sign In'}
          </button>

          <p
            className={`login__notice${notice ? ` is-${notice.tone}` : ''}`}
            role={notice?.tone === 'error' ? 'alert' : 'status'}
            aria-live={notice?.tone === 'error' ? 'assertive' : 'polite'}
          >
            {notice ? notice.text : ''}
          </p>
        </form>
        )}

        <div className="divider" role="separator" aria-label="or">
          <span aria-hidden="true">or</span>
        </div>

        <div className="social">
          <button type="button" className="btn btn--social" onClick={() => onSocial('Google')}>
            <GoogleIcon />
            Google
          </button>
          <button type="button" className="btn btn--social" onClick={() => onSocial('Facebook')}>
            <FacebookIcon />
            Facebook
          </button>
          <button type="button" className="btn btn--social" onClick={() => onSocial('Instagram')}>
            <InstagramIcon />
            Instagram
          </button>
          <button type="button" className={`btn btn--social${otp ? ' is-active' : ''}`} onClick={openPhone}>
            <PhoneIcon />
            Phone (OTP)
          </button>
        </div>
      </section>
      </div>
    </main>
  );
}

function EyeIcon({ off }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      {off && (
        <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      )}
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M22.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h5.9a5.05 5.05 0 0 1-2.19 3.31v2.75h3.54c2.07-1.91 3.25-4.72 3.25-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.54-2.75c-.98.66-2.24 1.05-3.74 1.05-2.87 0-5.31-1.94-6.18-4.55H2.17v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.82 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.17a11 11 0 0 0 0 9.88l3.65-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 12 1 11 11 0 0 0 2.17 7.06L5.82 9.9C6.69 7.3 9.13 5.38 12 5.38Z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="11" fill="#1877F2" />
      <path fill="#fff" d="M13.4 19.5v-6h2l.3-2.4h-2.3V9.6c0-.7.2-1.2 1.2-1.2h1.2V6.3c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.8H9v2.4h2v6h2.4Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#FEDA75" />
          <stop offset=".35" stopColor="#FA7E1E" />
          <stop offset=".6" stopColor="#D62976" />
          <stop offset=".85" stopColor="#962FBF" />
          <stop offset="1" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig-grad)" />
      <circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" strokeWidth="1.9" />
      <circle cx="17.3" cy="6.7" r="1.2" fill="#fff" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10.5 18h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
    </svg>
  );
}

// Left-panel carousel: each picture shows for 5 s, then slides right-to-left to the next, looping.
// A copy of the first slide sits at the end so the loop always moves in the same direction.
const SLIDES = [
  { src: astrologerImg, cls: 'is-astrologer' },
  { src: familyImg, cls: 'is-family' },
];
const SLIDE_MS = 5000;

function LoginCarousel() {
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  useEffect(() => {
    const t = setInterval(() => { setAnimate(true); setIndex((i) => i + 1); }, SLIDE_MS);
    return () => clearInterval(t);
  }, []);
  function onEnd() {
    if (index >= SLIDES.length) { setAnimate(false); setIndex(0); } // jump back from the copy without a visible move
  }
  const all = SLIDES.concat(SLIDES[0]);
  return (
    <div className="carousel">
      <div
        className={`carousel__track${animate ? ' is-animating' : ''}`}
        style={{ transform: `translateX(-${index * 100}%)` }}
        onTransitionEnd={onEnd}
      >
        {all.map((s, i) => (
          <div className="carousel__slide" key={i}>
            <img src={s.src} alt="" className={`login__img ${s.cls}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
