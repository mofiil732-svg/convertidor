import { ArrowLeftRight, Moon, Sun, Table2 } from 'lucide-react'

export default function Header({ tema, onTema, onTabla }) {
  return (
    <header className="sticky top-0 z-40 border-b borde bg-[var(--surface)]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/25">
          <ArrowLeftRight size={19} strokeWidth={2.2} />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-lg font-bold leading-tight tracking-tight tx1">
            Convertidor<span className="text-cyan-500">.</span>
          </h1>
          <p className="truncate text-[11px] tx3">
            Magnitudes físicas · Taller 3.3.1 · ADSO
          </p>
        </div>

        <button
          type="button"
          onClick={onTabla}
          className="flex items-center gap-2 rounded-xl border borde field px-3 py-2 text-sm font-medium tx2 transition-colors hover:tx1 hover:border-cyan-500/40"
          title="Ver tabla de unidades y factores"
        >
          <Table2 size={16} />
          <span className="hidden sm:inline">Tabla de unidades</span>
        </button>

        <button
          type="button"
          onClick={onTema}
          aria-label={tema === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          className="flex h-9 w-9 items-center justify-center rounded-xl border borde field tx2 transition-all hover:tx1 hover:border-cyan-500/40 hover:rotate-12"
        >
          {tema === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  )
}
