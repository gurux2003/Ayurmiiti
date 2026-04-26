import React, { useState, useEffect } from 'react';
import { ShoppingCart, Menu, X } from 'lucide-react';

const Navbar = ({ cartCount, onCartClick, settings = {} }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const storeName = settings.storeName || 'Ayurmitti';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white shadow-lg' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <a href="#home" className="block">
              <img
                src="/logo.png"
                alt={`${storeName} logo`}
                className="h-12 md:h-14 w-auto object-contain"
              />
            </a>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#home" className={`${
              isScrolled ? 'text-gray-700' : 'text-white'
            } hover:text-green-600 transition-colors duration-200`}>
              Home
            </a>
            <a href="#product" className={`${
              isScrolled ? 'text-gray-700' : 'text-white'
            } hover:text-green-600 transition-colors duration-200`}>
              Product
            </a>
            <a href="#benefits" className={`${
              isScrolled ? 'text-gray-700' : 'text-white'
            } hover:text-green-600 transition-colors duration-200`}>
              Benefits
            </a>
            <a href="#faq" className={`${
              isScrolled ? 'text-gray-700' : 'text-white'
            } hover:text-green-600 transition-colors duration-200`}>
              FAQ
            </a>
          </div>

          {/* Cart Button */}
          <div className="flex items-center space-x-4">
            <button
              onClick={onCartClick}
              className={`relative p-2 rounded-lg transition-all duration-200 ${
                isScrolled ? 'text-gray-700 hover:bg-gray-100' : 'text-white hover:bg-white/10'
              }`}
            >
              <ShoppingCart size={24} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`md:hidden p-2 rounded-lg transition-all duration-200 ${
                isScrolled ? 'text-gray-700 hover:bg-gray-100' : 'text-white hover:bg-white/10'
              }`}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <a href="#home" className="block px-3 py-2 text-gray-700 hover:text-green-600 hover:bg-gray-50 rounded-md">
                Home
              </a>
              <a href="#product" className="block px-3 py-2 text-gray-700 hover:text-green-600 hover:bg-gray-50 rounded-md">
                Product
              </a>
              <a href="#benefits" className="block px-3 py-2 text-gray-700 hover:text-green-600 hover:bg-gray-50 rounded-md">
                Benefits
              </a>
              <a href="#faq" className="block px-3 py-2 text-gray-700 hover:text-green-600 hover:bg-gray-50 rounded-md">
                FAQ
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
