import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { label: 'Discover', target: 'discover' },
  { label: 'Properties', target: 'properties' },
  { label: '3D Experience', target: 'viewer-3d' },
  { label: 'About', target: 'about' },
  { label: 'Contact', target: 'contact' },
];

export default function Navbar({ onNavigateSection }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (target: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(target);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-[#1C1B19]/15 bg-[#F5F2EB]/95'
          : 'border-b border-[#1C1B19]/10 bg-[#F5F2EB]'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-8 px-6 sm:px-10 lg:px-14">
        {/* Zone 1: Editorial Wordmark */}
        <a
          href="#discover"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('discover');
          }}
          className="font-editorial text-[19px] font-normal tracking-[0.28em] text-[#1C1B19] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#947449]"
        >
          AURELIA
        </a>

        {/* Zone 2: Minimal Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 lg:gap-11"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.target}
              href={`#${link.target}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(link.target);
              }}
              className="group relative py-1 text-[12px] font-medium tracking-[0.12em] text-[#5A5750] uppercase transition-colors duration-200 hover:text-[#1C1B19] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#947449]"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#947449] transition-transform duration-300 ease-out group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: Refined Hairline Action CTA + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('properties')}
            className="hidden sm:inline-flex min-h-[40px] items-center justify-center border border-[#1C1B19] bg-transparent px-5 py-2 text-[11px] font-medium tracking-[0.14em] text-[#1C1B19] uppercase transition-colors duration-200 hover:bg-[#1C1B19] hover:text-[#F5F2EB] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#947449]"
          >
            Explore Properties
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center border border-[#1C1B19]/20 text-[#1C1B19] transition-colors hover:border-[#1C1B19] md:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#947449]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="border-b border-[#1C1B19]/15 bg-[#F5F2EB] px-6 py-6 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.target}
                  href={`#${link.target}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.target);
                  }}
                  className="flex min-h-[48px] items-center border-b border-[#1C1B19]/10 text-xs font-medium tracking-[0.14em] text-[#1C1B19] uppercase transition-colors hover:text-[#947449]"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => handleNavClick('properties')}
                className="mt-5 flex min-h-[46px] w-full items-center justify-center border border-[#1C1B19] bg-[#1C1B19] px-5 py-3 text-xs font-medium tracking-[0.14em] text-[#F5F2EB] uppercase transition-colors hover:bg-[#947449] hover:border-[#947449] cursor-pointer"
              >
                Explore Properties
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
