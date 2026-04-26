import React, { useEffect, useState } from 'react';
import { Mail, Instagram, Facebook, Twitter, Youtube, Clock } from 'lucide-react';
import { getSettings } from '../api';

const ComingSoon = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [settings, setSettings] = useState({
    storeName: 'Ayurmitti',
    email: 'info@ayurmitti.com',
    phone: '+91 9636910582',
    address: 'Rajasthan, India'
  });

  useEffect(() => {
    let mounted = true;

    const loadSettings = async () => {
      const savedSettings = await getSettings();
      if (mounted) {
        setSettings(savedSettings);
      }
    };

    loadSettings();

    const handleSettingsUpdate = (event) => setSettings(event.detail);
    window.addEventListener('settings-updated', handleSettingsUpdate);

    return () => {
      mounted = false;
      window.removeEventListener('settings-updated', handleSettingsUpdate);
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
      setTimeout(() => setIsSubmitted(false), 3000);
      setEmail('');
    }
  };

  return (
    <div className="relative overflow-hidden min-h-screen bg-gradient-to-br from-brown via-brown/95 to-gold/30 flex items-center justify-center">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      <div className="pointer-events-none absolute -top-20 -left-20 h-64 w-64 rounded-full bg-gold/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

      <div className="relative z-10 text-center px-6 md:px-12 max-w-6xl mx-auto py-4">
        {/* Logo */}
        <div className="mb-4 md:mb-5">
          <img
            src="/logo.png"
            alt={settings.storeName || 'Ayurmitti'}
            className="mx-auto w-[280px] sm:w-[340px] md:w-[430px] h-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)] transition-transform duration-500 hover:scale-95"
          />
        </div>

        {/* Main Heading */}
        <h1 className="text-5xl md:text-6xl font-serif font-bold text-white mb-2">
          Coming Soon
        </h1>
        <p className="text-xl md:text-2xl text-white/90 mb-5 max-w-2xl mx-auto">
          Stay tuned for our official launch date
        </p>

        {/* Email Signup */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3 md:p-4 max-w-md mx-auto mb-3">
          <h3 className="text-lg font-semibold text-white mb-1">
            Get Notified
          </h3>
          
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/60 focus:outline-none focus:border-gold transition-colors text-sm"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 bg-gold text-brown font-semibold rounded-lg hover:bg-gold/90 transition-colors duration-300 whitespace-nowrap text-sm"
            >
              {isSubmitted ? 'Subscribed!' : 'Notify Me'}
            </button>
          </form>
        </div>

        {/* Contact Info */}
        <div className="flex flex-wrap justify-center gap-4 text-white/80 mb-2">
          <a href={`mailto:${settings.email}`} className="flex items-center gap-2 hover:text-gold transition-colors text-sm">
            <Mail size={16} />
            <span>{settings.email}</span>
          </a>
          <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="flex items-center gap-2 hover:text-gold transition-colors text-sm">
            <Clock size={16} />
            <span>{settings.phone}</span>
          </a>
        </div>

        {/* Social Links */}
        <div className="flex justify-center gap-3 mb-2">
          <a 
            href="https://facebook.com/ayurmitti"
            target="_blank"
            rel="noreferrer noopener"
            className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-gold hover:text-brown transition-all duration-300"
            aria-label="Facebook"
          >
            <Facebook size={18} />
          </a>
          <a 
            href="https://instagram.com/ayurmitti_official"
            target="_blank"
            rel="noreferrer noopener"
            className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-gold hover:text-brown transition-all duration-300"
            aria-label="Instagram"
          >
            <Instagram size={18} />
          </a>
          <a
            href="https://youtube.com/@ayurmitti"
            target="_blank"
            rel="noreferrer noopener"
            className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-gold hover:text-brown transition-all duration-300"
            aria-label="YouTube"
          >
            <Youtube size={18} />
          </a>
          <a
            href="https://x.com/ayurmitti"
            target="_blank"
            rel="noreferrer noopener"
            className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-gold hover:text-brown transition-all duration-300"
            aria-label="X (Twitter)"
          >
            <Twitter size={18} />
          </a>
        </div>

        {/* Footer */}
        <div className="text-white/50 text-xs">
          <p>© 2026 {settings.storeName || 'Ayurmitti'}. All rights reserved.</p>
          <p>{settings.address}</p>
        </div>
      </div>
    </div>
  );
};

export default ComingSoon;
