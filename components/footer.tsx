import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex flex-col items-center md:items-start">
            <div className="flex flex-col">
              <span className="text-lg font-bold text-foreground">travel</span>
              <span className="text-xs font-medium text-muted-foreground tracking-wider">by DESOBEDIENTES</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground text-center md:text-left">
              Viaja con precio final claro y 3 opciones en minutos
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <Link href="/legal/terms" className="text-muted-foreground hover:text-foreground transition-colors">
              Términos y Condiciones
            </Link>
            <Link href="/legal/privacy" className="text-muted-foreground hover:text-foreground transition-colors">
              Aviso de Privacidad
            </Link>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-border text-center text-sm text-muted-foreground">
          <p>© 2025 Desobedientes. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  )
}
