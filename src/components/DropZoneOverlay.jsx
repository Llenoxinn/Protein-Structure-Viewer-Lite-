import { IconUpload } from './Icons'

export default function DropZoneOverlay({ visible }) {
  if (!visible) return null

  return (
    <div
      aria-live="polite"
      className="popover-enter fixed inset-0 z-50 flex items-center justify-center bg-[#F7F6F3]/85 dark:bg-[#0D0D0F]/85 backdrop-blur-sm p-6"
    >
      <div className="flex flex-col items-center gap-3 px-10 py-9 rounded-2xl border-2 border-dashed border-accent bg-white/90 dark:bg-[#141417]/90 shadow-[0_12px_40px_rgba(0,0,0,0.12)] text-center">
        <div className="w-11 h-11 rounded-xl bg-accent/15 text-accent-700 dark:text-accent flex items-center justify-center">
          <IconUpload className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-[#111111] dark:text-[#EDEDEE]">
            Drop coordinate file to inspect
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#6B6A67] dark:text-white/55">
            Supports .pdb, .ent, and .cif (mmCIF) formats
          </p>
        </div>
      </div>
    </div>
  )
}
