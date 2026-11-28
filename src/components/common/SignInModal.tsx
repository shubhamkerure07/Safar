import React, { useState } from 'react';
import { Sparkles, User, X } from 'lucide-react';
import { UserProfile } from '../../types/railway';

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignIn: (user: UserProfile) => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({
  isOpen,
  onClose,
  onSignIn,
}) => {
  const [name, setName] = useState('Ananya Sharma');
  const [email, setEmail] = useState('ananya.sharma@example.in');
  const [phone, setPhone] = useState('+91 98450 11223');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSignIn({
      name: name.trim() || 'Ananya Sharma',
      email: email.trim() || 'ananya.sharma@example.in',
      phone: phone.trim() || '+91 98450 11223',
      preferredAssistance: false,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-safar-navy-deep/55 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-safar-border bg-white p-6 sm:p-7 shadow-panel space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-safar-navy text-white">
              <User className="w-5 h-5" />
            </span>
            <div>
              <h2
                id="signin-modal-title"
                className="font-display text-xl font-bold text-safar-navy"
              >
                Sign in to SAFAR
              </h2>
              <p className="text-xs text-safar-muted">
                Sync saved travellers and tickets across sessions
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in"
            className="rounded-full p-2 text-safar-muted hover:bg-safar-surface"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-safar-navy mb-1">
              Full name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-safar-border bg-safar-cream/60 px-3.5 py-2.5 text-sm text-safar-ink focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-safar-navy mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-safar-border bg-safar-cream/60 px-3.5 py-2.5 text-sm text-safar-ink focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-safar-navy mb-1">
              Mobile number
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-safar-border bg-safar-cream/60 px-3.5 py-2.5 text-sm text-safar-ink focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-terracotta py-3 text-sm font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
          >
            <Sparkles className="w-4 h-4" />
            <span>Continue with Demo Profile</span>
          </button>
        </form>
      </div>
    </div>
  );
};
