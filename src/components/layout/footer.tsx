import { SITE_CONFIG } from '@/lib/constants'

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="max-w-4xl mx-auto px-6 py-12 text-center">
        <div className="divider-ornament mb-6 max-w-xs mx-auto">
          <span className="w-1 h-1 rounded-full bg-accent shrink-0" />
        </div>
        <p className="text-muted text-sm">
          {SITE_CONFIG.name} · {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  )
}
