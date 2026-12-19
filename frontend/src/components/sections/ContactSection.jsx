import { useState } from 'react';
import {
  Mail,
  Phone,
  Send,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  FiGithub as Github,
  FiLinkedin as Linkedin,
  FiTwitter as Twitter,
  FiInstagram as Instagram,
} from 'react-icons/fi';
import { SiChessdotcom } from 'react-icons/si';
import { personalDetails } from '../../data';

export default function ContactSection() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const email = personalDetails.emails[0];
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        throw new Error('Fallback needed');
      }
    } catch {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = email;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      } catch (err) {
        console.error('Copy failed:', err);
      }
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setFormStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setFormStatus('success');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setFormStatus('error');
      }
    } catch (err) {
      console.error(err);
      setFormStatus('error');
    }
    setTimeout(() => setFormStatus(''), 5000);
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="font-display text-3xl font-semibold text-white">
            Establish an uplink.
          </h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Open for full-stack MERN roles, freelance engineering, and creative 3D web builds.
          </p>

          <div className="flex items-center justify-between p-4 rounded-xl bg-[#080e1e]/85 border border-sky-400/25">
            <a
              href={`mailto:${personalDetails.emails[0]}`}
              className="flex items-center gap-3 flex-1 min-w-0"
            >
              <div className="p-2.5 bg-sky-500/15 text-sky-400 rounded-lg shrink-0">
                <Mail size={18} />
              </div>
              <div className="truncate">
                <p className="text-[10px] font-mono-tech uppercase text-slate-400">Email</p>
                <p className="text-sm text-white font-semibold truncate">
                  {personalDetails.emails[0]}
                </p>
              </div>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="px-3 py-2 bg-[#0e172f] border border-sky-400/30 hover:border-sky-400 text-slate-200 rounded-lg transition-colors ml-2 shrink-0 flex items-center gap-1.5 text-xs font-mono-tech"
            >
              {copiedEmail ? (
                <>
                  <Check size={14} className="text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <a
            href={`tel:${personalDetails.phones[0]}`}
            className="flex items-center gap-3 p-4 rounded-xl bg-[#080e1e]/85 border border-sky-400/25 hover:border-sky-400 transition-colors"
          >
            <div className="p-2.5 bg-sky-500/15 text-sky-400 rounded-lg">
              <Phone size={18} />
            </div>
            <div>
              <p className="text-[10px] font-mono-tech uppercase text-slate-400">Phone</p>
              <p className="text-sm text-white font-semibold">
                {personalDetails.phones[0]}
              </p>
            </div>
          </a>

          <div className="flex items-center gap-3 pt-2">
            {[
              { icon: <Github size={18} />, link: personalDetails.socials.github, label: 'GitHub' },
              { icon: <Linkedin size={18} />, link: personalDetails.socials.linkedin, label: 'LinkedIn' },
              { icon: <Twitter size={18} />, link: personalDetails.socials.twitter, label: 'Twitter' },
              { icon: <Instagram size={18} />, link: personalDetails.socials.instagram, label: 'Instagram' },
              { icon: <SiChessdotcom size={18} />, link: personalDetails.socials.chess, label: 'Chess.com' },
            ].map((social, idx) => (
              <a
                key={idx}
                href={social.link}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="p-3 bg-[#080e1e] border border-sky-400/25 hover:border-sky-400 rounded-xl text-slate-400 hover:text-sky-300 transition-all"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleContactSubmit}
          className="space-y-3.5 p-5 rounded-2xl bg-[#080e1e]/85 border border-sky-400/20 relative"
        >
          <div className="space-y-1">
            <label className="text-[11px] font-mono-tech uppercase text-slate-400">
              Name
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-[#0e172f] border border-sky-400/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              placeholder="Your name"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-mono-tech uppercase text-slate-400">
              Email
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-[#0e172f] border border-sky-400/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              placeholder="you@example.com"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-mono-tech uppercase text-slate-400">
              Message
            </label>
            <textarea
              required
              rows="3"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full bg-[#0e172f] border border-sky-400/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 resize-none"
              placeholder="Tell me about your opportunity..."
            />
          </div>
          <button
            disabled={formStatus === 'sending'}
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-sky-500 to-indigo-500 hover:brightness-110 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {formStatus === 'sending' ? (
              <span className="animate-pulse">Sending...</span>
            ) : (
              <>
                <Send size={16} /> Send Message
              </>
            )}
          </button>

          {formStatus === 'success' && (
            <div className="absolute inset-0 bg-[#050914]/95 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center text-emerald-400">
              <CheckCircle2 size={40} className="mb-2" />
              <p className="font-display text-2xl font-semibold">Message Sent</p>
            </div>
          )}
          {formStatus === 'error' && (
            <p className="text-red-400 text-xs flex items-center gap-1.5">
              <AlertCircle size={14} /> Failed to send. Please try again.
            </p>
          )}
        </form>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-sky-400/15">
        <img
          src="/signature.png"
          alt="Keshav Kundan Signature"
          className="h-10 w-auto opacity-85"
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
        <p className="text-[11px] font-mono-tech uppercase tracking-widest text-slate-500">
          &copy; {new Date().getFullYear()} Keshav Kundan &bull; Tech World Edition
        </p>
      </div>
    </div>
  );
}
