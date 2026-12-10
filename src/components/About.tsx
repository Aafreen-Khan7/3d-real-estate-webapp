import { motion } from 'motion/react';
import { PROPERTIES } from '../data/properties';

export default function About() {
  const studioShowcase = PROPERTIES[5]; // Atelier Meadow House

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-b border-[#1C1B19]/15 bg-[#F5F2EB] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        {/* Oversized Editorial Manifesto Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl border-b border-[#1C1B19]/15 pb-12"
        >
          <p className="text-[11px] font-medium tracking-[0.16em] text-[#755934] uppercase">
            The Aurelia Philosophy
          </p>
          <h2
            id="about-heading"
            className="mt-4 font-editorial text-3xl font-normal leading-[1.12] tracking-[-0.015em] text-[#1C1B19] sm:text-5xl text-balance"
          >
            Architecture experienced as{' '}
            <em className="font-editorial italic text-[#755934]">
              volume, light, and permanence.
            </em>
          </h2>
        </motion.div>

        {/* Asymmetric 5 : 7 Editorial Spread */}
        <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Portrait Architectural Plate */}
          <motion.figure
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="aspect-[4/5] w-full overflow-hidden bg-[#EBE6DC]">
              <img
                src={studioShowcase.image}
                alt={studioShowcase.imageAlt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1C1B19]/15 pb-3 text-xs text-[#5A5750]">
              <span className="font-medium text-[#1C1B19]">
                {studioShowcase.name}, {studioShowcase.location}
              </span>
              <span>{studioShowcase.specs.architect}</span>
            </figcaption>
          </motion.figure>

          {/* Right Narrative & Three Curatorial Principles */}
          <div className="lg:col-span-7">
            <p className="max-w-2xl text-base leading-[1.8] text-[#1C1B19] sm:text-[17px]">
              AURELIA ESTATES was founded on a quiet conviction: exceptional homes deserve to be
              discovered with the same rigor and restraint with which they are designed. Rather
              than crowding collectors with undifferentiated listings, our portfolio isolates
              residences defined by honest materials, site sensitivity, and enduring spatial
              proportion.
            </p>

            <div className="mt-10 divide-y divide-[#1C1B19]/15 border-y border-[#1C1B19]/15">
              <div className="grid grid-cols-1 gap-2 py-7 sm:grid-cols-12 sm:gap-6">
                <span className="font-mono text-xs text-[#755934] sm:col-span-2">01</span>
                <div className="sm:col-span-10">
                  <h3 className="font-editorial text-2xl font-normal text-[#1C1B19]">
                    Architectural Provenance
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.75] text-[#5A5750]">
                    Every residence in our collection is chosen for structural clarity—Roman
                    travertine plinths, western red cedar, patinated bronze mullions, and
                    low-iron glazing engineered to weather gracefully within its landscape.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 py-7 sm:grid-cols-12 sm:gap-6">
                <span className="font-mono text-xs text-[#755934] sm:col-span-2">02</span>
                <div className="sm:col-span-10">
                  <h3 className="font-editorial text-2xl font-normal text-[#1C1B19]">
                    Spatial Honesty in 3D
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.75] text-[#5A5750]">
                    Flat floorplans rarely convey how a cantilevered terrace catches
                    late-afternoon light or how an infinity basin anchors a hillside. Our WebGL
                    architectural studies let you inspect volume, shadow, and sightlines directly.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 py-7 sm:grid-cols-12 sm:gap-6">
                <span className="font-mono text-xs text-[#755934] sm:col-span-2">03</span>
                <div className="sm:col-span-10">
                  <h3 className="font-editorial text-2xl font-normal text-[#1C1B19]">
                    Discreet Private Advisory
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.75] text-[#5A5750]">
                    Across Montecito, Aspen, Lake Como, Tribeca, Cabo, and Hudson Valley, our
                    advisory desks pair architectural historians with private specialists to guide
                    site evaluation and acquisition.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-medium tracking-[0.14em] text-[#755934] uppercase">
                  North America Salon
                </p>
                <p className="mt-1.5 font-editorial text-xl text-[#1C1B19]">
                  New York &amp; Montecito
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium tracking-[0.14em] text-[#755934] uppercase">
                  European Desk
                </p>
                <p className="mt-1.5 font-editorial text-xl text-[#1C1B19]">
                  Milan &amp; Lake Como
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
