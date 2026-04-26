import React from 'react';
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin } from 'lucide-react';

const Footer = ({ settings = {} }) => {
  const currentYear = new Date().getFullYear();
  const storeName = settings.storeName || 'Ayurmitti';
  const email = settings.email || 'info@ayurmitti.com';
  const phone = settings.phone || '+91 9636910582';
  const address = settings.address || 'Rajasthan, India';

  return (
    <footer className="bg-brown text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="lg:col-span-1">
              <div className="w-[220px] md:w-[260px] mb-5">
                <img
                  src="/logo.png"
                  alt={`${storeName} Logo`}
                  className="w-full h-auto object-contain"
                />
              </div>
              <p className="text-white/80 leading-relaxed mb-6">
                Discover the ancient wisdom of Ayurveda with our premium Multani Mitti. 
                Pure, natural, and effective skincare from the heart of India.
              </p>
              <div className="flex space-x-4">
                <a
                  href="https://facebook.com/ayurmitti"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Facebook"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors duration-300"
                >
                  <Facebook size={18} />
                </a>
                <a
                  href="https://instagram.com/ayurmitti_official"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Instagram"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors duration-300"
                >
                  <Instagram size={18} />
                </a>
                <a
                  href="https://youtube.com/@ayurmitti"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="YouTube"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors duration-300"
                >
                  <Youtube size={18} />
                </a>
                <a
                  href="https://x.com/ayurmitti"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="X (Twitter)"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors duration-300"
                >
                  <Twitter size={18} />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#home" className="text-white/80 hover:text-gold transition-colors duration-300">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#product" className="text-white/80 hover:text-gold transition-colors duration-300">
                    Products
                  </a>
                </li>
                <li>
                  <a href="#benefits" className="text-white/80 hover:text-gold transition-colors duration-300">
                    Benefits
                  </a>
                </li>
                <li>
                  <a href="#faq" className="text-white/80 hover:text-gold transition-colors duration-300">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            {/* Customer Care */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Customer Care</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-white/80 hover:text-green-400 transition-colors duration-300">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#" className="text-white/80 hover:text-green-400 transition-colors duration-300">
                    Contact Us
                  </a>
                </li>
                <li>
                  <a href="#" className="text-white/80 hover:text-green-400 transition-colors duration-300">
                    Shipping Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="text-white/80 hover:text-green-400 transition-colors duration-300">
                    Return Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="text-white/80 hover:text-green-400 transition-colors duration-300">
                    Privacy Policy
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Get in Touch</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-green-400" />
                  <a href={`mailto:${email}`} className="text-white/80 hover:text-gold transition-colors duration-300">
                    {email}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-green-400" />
                  <a href={`tel:${phone.replace(/\s+/g, '')}`} className="text-white/80 hover:text-gold transition-colors duration-300">
                    {phone}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-green-400" />
                  <span className="text-white/80">
                    {address}
                  </span>
                </div>
              </div>

              {/* Newsletter */}
              <div className="mt-6">
                <h5 className="font-semibold mb-2">Subscribe to Our Newsletter</h5>
                <div className="flex">
                  <input
                    type="email"
                    placeholder="Your email"
                    className="flex-1 px-4 py-2 rounded-l-lg text-brown focus:outline-none focus:ring-2 focus:ring-gold"
                  />
                  <button className="bg-green-600 text-white px-4 py-2 rounded-r-lg hover:bg-green-700 transition-colors duration-300">
                    Subscribe
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/20 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-white/60 text-sm mb-4 md:mb-0">
              {currentYear} {storeName}. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm text-white/60">
              <span>Made with in India</span>
              <span>|</span>
              <a href="#" className="hover:text-green-200 transition-colors duration-300">
                Terms of Service
              </a>
              <span>|</span>
              <a href="#" className="hover:text-green-200 transition-colors duration-300">
                Privacy Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
