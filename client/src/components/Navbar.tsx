import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Menu, X } from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY >= 100);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'Architecture', href: '#architecture' },
    { label: 'Live AI', href: '#live-ai' },
    { label: 'Live Class Demo', href: '#class-demo' },
    { label: 'Impact', href: '#impact' },
    { label: 'Dashboard', href: '/dashboard', isRoute: true },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 bg-nb-yellow border-b-2 border-black transition-all duration-200 ${
        scrolled ? 'h-16 shadow-[0_4px_0px_0px_#000000]' : 'h-20'
      }`}
    >
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Left: Logo */}
        <Link
          to="/"
          className="flex items-center gap-3 group"
          data-cursor="HOME"
        >
          <div className="w-10 h-10 bg-black border-2 border-black rounded-lg flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-nb-yellow" />
          </div>
          <span className="font-heading text-2xl font-extrabold tracking-tighter text-black">
            HostelOS
          </span>
        </Link>

        {/* Center: Horizontal Links */}
        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((item) =>
            item.isRoute ? (
              <Link
                key={item.label}
                to={item.href}
                data-cursor="OPEN"
                className="font-body text-sm font-bold text-black hover:underline decoration-2 underline-offset-4"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.href}
                data-cursor="JUMP"
                className="font-body text-sm font-bold text-black hover:underline decoration-2 underline-offset-4"
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        {/* Right: Neo-Brutalist Push Button */}
        <div className="hidden md:flex items-center">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            data-cursor="LAUNCH"
            className="bg-black text-white px-5 py-2.5 border-2 border-black rounded-xl font-heading font-bold text-sm shadow-[4px_4px_0px_0px_#000000] transition-all duration-200 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none"
          >
            Launch Live Demo
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          aria-label="Toggle Menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden w-10 h-10 bg-white border-2 border-black rounded-xl flex items-center justify-center nb-shadow-sm"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-nb-yellow border-b-2 border-black px-4 py-4 flex flex-col gap-3">
          {navLinks.map((item) =>
            item.isRoute ? (
              <Link
                key={item.label}
                to={item.href}
                onClick={() => setMobileOpen(false)}
                className="font-body text-base font-bold text-black py-1"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="font-body text-base font-bold text-black py-1"
              >
                {item.label}
              </a>
            )
          )}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              navigate('/dashboard');
            }}
            className="bg-black text-white px-5 py-3 border-2 border-black rounded-xl font-heading font-bold text-sm nb-shadow-sm mt-1"
          >
            Launch Live Demo
          </button>
        </div>
      )}
    </header>
  );
}
