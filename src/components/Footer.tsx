import { ArrowUpRight } from 'lucide-react';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
}

const FOOTER_LINKS = [
  { label: '3D Towers', target: 'discover' },
  { label: 'Floor Plans', target: 'floor-explorer' },
  { label: '360° Tour', target: 'room-tour' },
  { label: 'Residences', target: 'properties' },
  { label: 'About', target: 'about' },
  { label: 'Contact', target: 'contact' },
];

export default function Footer({ onNavigateSection }: FooterProps) {
  return (
    <footer className="bg-[#1C1B19] text-[#F5F2EB]">
      <div className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 lg:px-14 lg:py-24">
        <div className="grid grid-cols-1 gap-12 border-b border-[#F5F2EB]/12 pb-16 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a
              href="#discover"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('discover');
              }}
              className="font-editorial text-2xl font-normal tracking-[0.28em] text-[#F5F2EB]"
            >
              AURELIA
            </a>
            <p className="mt-5 max-w-sm text-sm leading-[1.75] text-[#C6C1B5]">
              Curating residences of enduring architectural merit across coastal ridges, alpine
              sanctuaries, and private city skylines.
            </p>
            <p className="mt-5 text-[11px] tracking-[0.06em] text-[#947449]">
              Demonstration Portfolio — All listings and enquiries are illustrative.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h2 className="text-[10px] font-medium tracking-[0.16em] text-[#9D998E] uppercase">
              Directory
            </h2>
            <ul className="mt-4 space-y-3">
              {FOOTER_LINKS.map((item) => (
                <li key={item.target}>
                  <a
                    href={`#${item.target}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection(item.target);
                    }}
                    className="inline-flex items-center text-sm text-[#E5E0D5] transition-colors hover:text-[#947449]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social Column */}
          <div className="md:col-span-4">
            <h2 className="text-[10px] font-medium tracking-[0.16em] text-[#9D998E] uppercase">
              Private Advisory Offices
            </h2>
            <div className="mt-4 space-y-2.5 text-sm text-[#E5E0D5]">
              <p>720 Mercer Street, Penthouse Suite · New York</p>
              <p>1180 Coast Village Road · Montecito, California</p>
              <p className="pt-1">
                <a
                  href="mailto:concierge@aureliaestates.example"
                  className="underline decoration-[#947449]/60 underline-offset-4 transition-colors hover:text-[#947449]"
                >
                  concierge@aureliaestates.example
                </a>
              </p>
              <p className="tabular-nums text-[#C6C1B5]">+1 (212) 555-0194</p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-6 text-[11px] tracking-[0.1em] text-[#C6C1B5] uppercase">
              <a
                href="#properties"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('properties');
                }}
                className="inline-flex items-center gap-1 transition-colors hover:text-[#F5F2EB]"
              >
                Portfolio
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="#viewer-3d"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('viewer-3d');
                }}
                className="inline-flex items-center gap-1 transition-colors hover:text-[#F5F2EB]"
              >
                3D Atelier
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('contact');
                }}
                className="inline-flex items-center gap-1 transition-colors hover:text-[#F5F2EB]"
              >
                Enquire
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 pt-8 text-xs text-[#9D998E] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} AURELIA ESTATES. All rights reserved.</p>
          <p>Architectural Real-Estate Demonstration Portfolio</p>
        </div>
      </div>
    </footer>
  );
}
