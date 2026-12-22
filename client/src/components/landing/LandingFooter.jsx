import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui';
import { CATEGORIES } from '../../data/categories';
import { contactApi } from '../../api/contact.api';

const CONTACT_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

const isValidContactEmail = (value) => {
  const normalized = value.trim();
  return normalized.length > 0 && normalized.length <= 120 && CONTACT_EMAIL_RE.test(normalized);
};

export default function LandingFooter({ onLanding = true }) {
  const link = (hash) => (onLanding ? hash : `/${hash}`);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | submitting | success | duplicate | error
  const [feedback, setFeedback] = useState('');

  const canSubmit = isValidContactEmail(email) && status !== 'submitting';

  const handleChange = (e) => {
    setEmail(e.target.value);
    if (status !== 'idle' && status !== 'submitting') {
      setStatus('idle');
      setFeedback('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!isValidContactEmail(normalized)) {
      setStatus('error');
      setFeedback('Please enter a valid email address.');
      return;
    }

    setStatus('submitting');
    setFeedback('');

    try {
      const data = await contactApi.submit(normalized);
      setStatus('success');
      setFeedback(data.message || 'Thanks! Your contact request has been saved.');
      setEmail('');
    } catch (err) {
      if (err.status === 409) {
        setStatus('duplicate');
        setFeedback(err.message || 'We already have a contact request for this email.');
      } else {
        setStatus('error');
        setFeedback(err.details?.[0] || err.message || 'Something went wrong. Please try again.');
      }
    }
  };

  return (
    <footer className="l-footer">
      <div className="l-footer__inner">
        <div className="l-footer__top">
          <div className="l-footer__brand">
            <div className="l-footer__word" aria-label="Moldify">
              Moldify<span>.</span>
            </div>

            <form className="l-footer__form" onSubmit={handleSubmit} noValidate>
              <label htmlFor="footer-contact-email" className="visually-hidden">
                Email address
              </label>
              <input
                id="footer-contact-email"
                className="l-footer__input"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={handleChange}
                maxLength={120}
                disabled={status === 'submitting'}
                aria-invalid={status === 'error' ? true : undefined}
                aria-describedby={feedback ? 'footer-contact-feedback' : undefined}
              />
              <Button
                type="submit"
                className="l-footer__submit"
                disabled={!canSubmit}
                loading={status === 'submitting'}
              >
                Contact Us
              </Button>
              {feedback && (
                <p
                  id="footer-contact-feedback"
                  className={`l-footer__feedback l-footer__feedback--${status}`}
                  role={status === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                >
                  {feedback}
                </p>
              )}
            </form>
          </div>

          <div className="l-footer__cols">
            <div>
              <h4>Product</h4>
              <a href={link('#how')}>How it works</a>
              <a href={link('#ai')}>AI Assistant</a>
              <a href={link('#features')}>Features</a>
              <a href={link('#pricing')}>Pricing</a>
            </div>
            <div>
              <h4>Made for</h4>
              {CATEGORIES.slice(0, 5).map((c) => (
                <a key={c.id} href={link('#examples')}>
                  {c.label}
                </a>
              ))}
            </div>
            <div>
              <h4>Account</h4>
              <Link to="/register">Create a store</Link>
              <Link to="/login">Log in</Link>
            </div>
          </div>
        </div>

        <div className="l-footer__bottom">
          <span>© {new Date().getFullYear()} Moldify. All rights reserved.</span>
          <span>Built by Byte Brothers</span>
        </div>
      </div>
    </footer>
  );
}
