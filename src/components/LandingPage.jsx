import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { CURATED_SPECIMENS } from '../utils/specimens'
import { LatticeSchematic, SpecimenSchematic } from './MolecularSchematics'
import { IconSun, IconMoon, IconArrowRight } from './Icons'

gsap.registerPlugin(ScrollTrigger)

const SCRUB_STATEMENT =
  'Fixed-width wwPDB and mmCIF coordinates parsed directly in JavaScript and rendered into raw Three.js instanced spheres, half-colored covalent bonds, and secondary-structure cartoon ribbons.'

export default function LandingPage({ onLaunchViewer, theme, toggleTheme }) {
  const containerRef = useRef(null)
  const scrubRef = useRef(null)
  const pinWrapperRef = useRef(null)
  const pinLeftRef = useRef(null)
  const isDark = theme === 'dark'

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const words = scrubRef.current?.querySelectorAll('.scrub-word')
        if (words?.length) {
          gsap.fromTo(
            words,
            { opacity: 0.14 },
            {
              opacity: 1,
              stagger: 0.06,
              ease: 'none',
              scrollTrigger: {
                trigger: scrubRef.current,
                start: 'top 78%',
                end: 'bottom 45%',
                scrub: 0.6,
              },
            },
          )
        }

        gsap.utils.toArray('.specimen-card').forEach((card) => {
          gsap.fromTo(
            card,
            { scale: 0.94, opacity: 0.5 },
            {
              scale: 1,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                end: 'top 48%',
                scrub: 0.5,
              },
            },
          )
        })
      })

      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        if (pinWrapperRef.current && pinLeftRef.current) {
          ScrollTrigger.create({
            trigger: pinWrapperRef.current,
            start: 'top 120px',
            end: 'bottom 65%',
            pin: pinLeftRef.current,
            pinSpacing: false,
          })
        }
      })

      return () => mm.revert()
    },
    { scope: containerRef },
  )

  return (
    <div
      ref={containerRef}
      className="min-h-full w-full bg-[#FBFBFA] dark:bg-dark text-[#111111] dark:text-[#EDEDEE] transition-colors duration-200"
    >
      {/* Floating Navigation Bar */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 pt-4">
        <nav className="studio-surface max-w-6xl mx-auto flex items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
            <span className="font-mono text-xs font-semibold tracking-tight">PDB Viewer</span>
          </div>

          <div className="hidden sm:flex items-center gap-6 text-xs text-[#6B6A67] dark:text-white/60">
            <a href="#architecture" className="hover:text-[#111111] dark:hover:text-white transition-colors">
              Architecture
            </a>
            <a href="#specimens" className="hover:text-[#111111] dark:hover:text-white transition-colors">
              Specimens
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="btn-press p-1.5 rounded-md border border-[#E5E4E0] dark:border-white/10 text-[#6B6A67] dark:text-white/65 hover:text-[#111111] dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              {isDark ? <IconSun className="w-3.5 h-3.5" /> : <IconMoon className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => onLaunchViewer()}
              className="btn-press px-3.5 py-1.5 rounded-md bg-[#111111] text-white hover:bg-[#2A2A2D] dark:bg-accent dark:text-[#0D0D0F] dark:hover:opacity-90 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              Open Studio
            </button>
          </div>
        </nav>
      </header>

      <main className="overflow-x-hidden w-full max-w-full">
        {/* Attention: Editorial Center Hero */}
        <section className="relative px-6 pt-24 pb-32 md:pt-36 md:pb-44">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35 dark:opacity-20"
            style={{
              background:
                'radial-gradient(60% 50% at 50% 25%, var(--color-accent, #4ade80) 0%, transparent 72%)',
              filter: 'blur(90px)',
            }}
          />

          <div className="relative max-w-6xl mx-auto text-center">
            <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E5E4E0] dark:border-white/10 bg-white/80 dark:bg-white/[0.04] font-mono text-[11px] text-[#555452] dark:text-white/65 mb-7">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              Raw Three.js · PDB &amp; mmCIF · Zero External Molecular Engines
            </p>

            <h1
              className="font-semibold tracking-[-0.03em] leading-[1.06] text-[#111111] dark:text-[#F5F5F6]"
              style={{ fontSize: 'clamp(2.75rem, 5.2vw, 5.25rem)' }}
            >
              Protein structures rendered in raw WebGL.
            </h1>

            <p className="mt-7 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed text-[#6B6A67] dark:text-white/60">
              Load any RCSB accession ID or drop a local <code className="font-mono text-sm">.pdb</code>,{' '}
              <code className="font-mono text-sm">.ent</code>, or <code className="font-mono text-sm">.cif</code> file.
              Explore cartoon ribbons, covalent bonds, sequence strips, and Ångström distances right in your browser.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => onLaunchViewer()}
                className="btn-press px-6 py-3 rounded-md bg-[#111111] text-white hover:bg-[#2A2A2D] dark:bg-accent dark:text-[#0D0D0F] dark:hover:opacity-90 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                Launch 3D Studio
              </button>
              <a
                href="#architecture"
                className="btn-press px-6 py-3 rounded-md border border-[#DCDCD8] dark:border-white/15 bg-white/75 dark:bg-white/[0.04] text-[#111111] dark:text-[#EDEDEE] hover:bg-[#F7F6F3] dark:hover:bg-white/[0.08] text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                Explore Architecture
              </a>
            </div>
          </div>
        </section>

        {/* Interest: 12-Col Bento Grid */}
        <section id="architecture" className="px-6 py-24 md:py-36 border-t border-[#E5E4E0] dark:border-white/[0.08]">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-3xl mb-14">
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] leading-tight">
                Engineered for direct geometry control.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#6B6A67] dark:text-white/55">
                Focused raw-Three.js primitives replace megabytes of black-box molecular viewer dependencies.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 grid-flow-dense gap-4">
              {/* Row 1: 7 + 5 = 12 */}
              <article className="card-hover group md:col-span-7 rounded-xl border border-[#E5E4E0] dark:border-white/[0.08] bg-white dark:bg-[#141417] overflow-hidden flex flex-col justify-between">
                <div className="p-7 sm:p-8">
                  <h3 className="text-xl font-semibold tracking-tight">Instanced Spheres, Bonds &amp; Cartoon Ribbons</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#6B6A67] dark:text-white/55 max-w-lg">
                    Atoms batch by element into <code className="font-mono text-xs">InstancedMesh</code> draw calls,
                    covalent bonds infer in O(N) via a 3D spatial hash and render as half-colored cylinders, and{' '}
                    <code className="font-mono text-xs">HELIX</code>/<code className="font-mono text-xs">SHEET</code>{' '}
                    annotations sculpt Frenet-frame cartoon ribbons.
                  </p>
                </div>
                <div className="relative h-48 overflow-hidden border-t border-[#E5E4E0] dark:border-white/[0.08] bg-[#F5F4F0] dark:bg-[#101013] text-[#111111] dark:text-white">
                  <LatticeSchematic />
                </div>
              </article>

              <article className="card-hover group md:col-span-5 rounded-xl border border-[#E5E4E0] dark:border-white/[0.08] bg-[#F7F6F3] dark:bg-[#141417] p-7 sm:p-8 flex flex-col justify-between overflow-hidden">
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">Dual wwPDB &amp; mmCIF Parsers</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#6B6A67] dark:text-white/55">
                    Zero-dependency parsers extract fixed-width 80-column PDB records and{' '}
                    <code className="font-mono text-xs">_atom_site</code> mmCIF tables, including resolution,
                    B-factors, secondary structure, and <code className="font-mono text-xs">CONECT</code> bonds.
                  </p>
                </div>
                <pre className="mt-8 p-4 rounded-lg border border-[#E5E4E0] dark:border-white/10 bg-white dark:bg-dark font-mono text-[11px] leading-relaxed text-[#2F3437] dark:text-white/75 overflow-x-auto">
{`ATOM      2  CA  ALA A   1
  xyz:  slice(30..54)  // Ångströms
  B:    slice(60, 66)  // Flexibility
  ss:   HELIX | SHEET  // Cartoon fold`}
                </pre>
              </article>

              {/* Row 2: 5 + 7 = 12 */}
              <article className="card-hover group md:col-span-5 rounded-xl border border-[#E5E4E0] dark:border-white/[0.08] bg-[#F7F6F3] dark:bg-[#141417] p-7 sm:p-8 flex flex-col justify-between overflow-hidden">
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">Adaptive LOD Pipeline</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#6B6A67] dark:text-white/55">
                    Matches sphere tessellation to visible atom count and drops to GPU vertex points for massive assemblies.
                  </p>
                </div>
                <div className="mt-6 space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between px-3 py-2 rounded-md bg-white dark:bg-dark border border-[#E5E4E0] dark:border-white/10">
                    <span className="text-[#6B6A67] dark:text-white/55">&le; 1,500 atoms</span>
                    <span>24-seg Physical Spheres</span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 rounded-md bg-white dark:bg-dark border border-[#E5E4E0] dark:border-white/10">
                    <span className="text-[#6B6A67] dark:text-white/55">1.5k – 4k atoms</span>
                    <span>16-seg Instanced Spheres</span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 rounded-md bg-white dark:bg-dark border border-[#E5E4E0] dark:border-white/10">
                    <span className="text-[#6B6A67] dark:text-white/55">4k – 8k atoms</span>
                    <span>10-seg Low-Poly Spheres</span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 rounded-md bg-white dark:bg-dark border border-[#E5E4E0] dark:border-white/10">
                    <span className="text-[#6B6A67] dark:text-white/55">&gt; 8,000 atoms</span>
                    <span>GPU Vertex Points</span>
                  </div>
                </div>
              </article>

              <article className="card-hover group md:col-span-7 rounded-xl border border-[#E5E4E0] dark:border-white/[0.08] bg-white dark:bg-[#141417] overflow-hidden flex flex-col justify-between">
                <div className="p-7 sm:p-8">
                  <h3 className="text-xl font-semibold tracking-tight">Scientific Schemes, Measurements &amp; Studio Workflow</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#6B6A67] dark:text-white/55 max-w-lg">
                    Color by CPK Element, Chain, Secondary Structure, B-Factor, or Kyte-Doolittle Hydrophobicity. Measure
                    3D Ångström distances, jump to residues via the Sequence Strip, or drive everything from the instant{' '}
                    <code className="font-mono text-xs">⌘K</code> Command Palette.
                  </p>
                </div>
                <div className="px-7 sm:px-8 pb-7 flex flex-wrap items-center gap-2.5 text-xs text-[#555452] dark:text-white/65">
                  {[
                    ['⌘K', 'Command Palette'],
                    ['M', 'Render Mode'],
                    ['E', 'Color Scheme'],
                    ['D', 'Measure Å'],
                    ['F', 'Depth Fog'],
                    ['R', 'Reset Camera'],
                  ].map(([k, label]) => (
                    <span
                      key={k}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#E5E4E0] dark:border-white/10 bg-[#F7F6F3] dark:bg-white/[0.04]"
                    >
                      <kbd className="kbd-key">{k}</kbd> {label}
                    </span>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Desire Part 1: Scrubbing Text Reveal */}
        <section className="px-6 py-28 md:py-44 border-t border-[#E5E4E0] dark:border-white/[0.08]">
          <div ref={scrubRef} className="max-w-5xl mx-auto">
            <p
              className="font-medium tracking-[-0.025em] leading-[1.22] text-[#111111] dark:text-[#F5F5F6]"
              style={{ fontSize: 'clamp(1.75rem, 3.4vw, 3rem)' }}
            >
              {SCRUB_STATEMENT.split(' ').map((word, idx) => (
                <span key={idx} className="scrub-word inline-block mr-[0.28em]">
                  {word}
                </span>
              ))}
            </p>
          </div>
        </section>

        {/* Desire Part 2: Pinned Split Specimen Gallery */}
        <section id="specimens" className="px-6 py-24 md:py-36 border-t border-[#E5E4E0] dark:border-white/[0.08]">
          <div ref={pinWrapperRef} className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 items-start">
            <div ref={pinLeftRef} className="md:col-span-5">
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] leading-tight">
                Curated RCSB specimens, one click away.
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#6B6A67] dark:text-white/55">
                Select any reference structure to fetch live coordinates from RCSB PDB (with automatic mmCIF fallback) and inspect it immediately in the 3D Studio.
              </p>
              <button
                type="button"
                onClick={() => onLaunchViewer('1CRN')}
                className="btn-press mt-7 px-5 py-2.5 rounded-md bg-[#111111] text-white hover:bg-[#2A2A2D] dark:bg-accent dark:text-[#0D0D0F] dark:hover:opacity-90 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                Open Default (1CRN)
              </button>
            </div>

            <div className="md:col-span-7 space-y-4">
              {CURATED_SPECIMENS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onLaunchViewer(item.id)}
                  className="specimen-card group w-full text-left rounded-xl border border-[#E5E4E0] dark:border-white/[0.08] bg-white dark:bg-[#141417] hover:border-[#BDBDB8] dark:hover:border-white/25 overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
                    <div className="sm:col-span-5 h-36 sm:h-auto overflow-hidden border-b sm:border-b-0 sm:border-r border-[#E5E4E0] dark:border-white/[0.08]">
                      <SpecimenSchematic type={item.accentHint} />
                    </div>
                    <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-accent-700 dark:text-accent">
                            {item.id}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-[#787774] dark:text-white/45">
                            {item.atoms} · {item.resolution}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-lg font-semibold tracking-tight">{item.name}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#6B6A67] dark:text-white/55">
                          {item.summary}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#111111] dark:text-white/85 group-hover:text-accent-700 dark:group-hover:text-accent transition-colors">
                        Inspect in 3D
                        <IconArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Action: High-Contrast Closing CTA */}
        <section className="px-6 py-28 md:py-40 border-t border-[#E5E4E0] dark:border-white/[0.08]">
          <div className="max-w-5xl mx-auto text-center">
            <h2
              className="font-semibold tracking-[-0.03em] leading-[1.08]"
              style={{ fontSize: 'clamp(2.25rem, 4.5vw, 4rem)' }}
            >
              Inspect any PDB or mmCIF file in seconds.
            </h2>
            <p className="mt-5 max-w-xl mx-auto text-sm sm:text-base text-[#6B6A67] dark:text-white/55">
              Drag and drop a local coordinate file or type any four-character RCSB accession code.
            </p>
            <div className="mt-9">
              <button
                type="button"
                onClick={() => onLaunchViewer()}
                className="btn-press px-7 py-3.5 rounded-md bg-[#111111] text-white hover:bg-[#2A2A2D] dark:bg-accent dark:text-[#0D0D0F] dark:hover:opacity-90 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                Launch 3D Studio
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="px-6 py-8 border-t border-[#E5E4E0] dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#787774] dark:text-white/45">
          <span className="font-mono">PDB Viewer — MIT License</span>
          <div className="flex items-center gap-5">
            <a
              href="https://www.rcsb.org/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#111111] dark:hover:text-white transition-colors"
            >
              RCSB PDB
            </a>
            <button
              type="button"
              onClick={() => onLaunchViewer()}
              className="hover:text-[#111111] dark:hover:text-white transition-colors"
            >
              3D Studio
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
