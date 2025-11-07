'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import Button from './Button';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      isScrolled 
        ? 'glass-effect shadow-lg backdrop-blur-xl' 
        : 'bg-transparent'
    }`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Title only, no logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-500">
              TaskFlow
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="#features" className="text-gray-700 hover:text-orange-600 font-medium transition-colors duration-300 relative group">
              Features
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-orange-600 to-amber-500 group-hover:w-full transition-all duration-300"></span>
            </Link>
            <Link href="#how-it-works" className="text-gray-700 hover:text-orange-600 font-medium transition-colors duration-300 relative group">
              How It Works
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-orange-600 to-amber-500 group-hover:w-full transition-all duration-300"></span>
            </Link>
            <Link href="#tech-stack" className="text-gray-700 hover:text-orange-600 font-medium transition-colors duration-300 relative group">
              Tech Stack
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-orange-600 to-amber-500 group-hover:w-full transition-all duration-300"></span>
            </Link>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-gray-700 hover:text-orange-600 font-medium transition-colors duration-300 relative group"
            >
              GitHub
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-orange-600 to-amber-500 group-hover:w-full transition-all duration-300"></span>
            </a>
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center space-x-3">
            <Button href="/login" variant="primary" className="bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 px-4 py-2 text-sm">
              Login
            </Button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg bg-gradient-to-r from-orange-100 to-amber-100 hover:from-orange-200 hover:to-amber-200 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-3 glass-effect rounded-2xl mt-2 shadow-xl border border-amber-100 animate-fade-in-up">
            <Link href="#features" className="block px-4 py-3 text-gray-700 hover:bg-orange-50 rounded-lg font-medium transition-colors duration-300" onClick={() => setMobileMenuOpen(false)}>
              Features
            </Link>
            <Link href="#how-it-works" className="block px-4 py-3 text-gray-700 hover:bg-orange-50 rounded-lg font-medium transition-colors duration-300" onClick={() => setMobileMenuOpen(false)}>
              How It Works
            </Link>
            <Link href="#tech-stack" className="block px-4 py-3 text-gray-700 hover:bg-orange-50 rounded-lg font-medium transition-colors duration-300" onClick={() => setMobileMenuOpen(false)}>
              Tech Stack
            </Link>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="block px-4 py-3 text-gray-700 hover:bg-orange-50 rounded-lg font-medium transition-colors duration-300"
            >
              GitHub
            </a>
            <div className="pt-4 border-t border-amber-100 space-y-2 px-4">
              <Button href="/login" variant="primary" className="w-full bg-gradient-to-r from-orange-600 to-amber-500">
                Login
              </Button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
