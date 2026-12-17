import type { ReactNode } from "react";

export function Card({ title, actions, children, className = "" }: { title?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <div className="card-head">
          {title && <h3>{title}</h3>}
          {actions && <div className="card-actions">{actions}</div>}
        </div>
      )}
      <div className="card-body">{children}</div>
    </section>
  );
}

export function Button({ children, onClick, variant = "primary", disabled }: { children: ReactNode; onClick?: () => void; variant?: "primary" | "ghost" | "danger"; disabled?: boolean }) {
  return (
    <button className={`btn ${variant}`} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function Input({ label, defaultValue, placeholder, type = "text", value, onChange }: { label?: string; defaultValue?: string; placeholder?: string; type?: string; value?: string; onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      <input className="input" type={type} defaultValue={defaultValue} value={value} onChange={onChange} placeholder={placeholder} />
    </label>
  );
}

export function Select({ label, options, defaultValue, onChange }: { label?: string; options: string[]; defaultValue?: string; onChange?: (v: string) => void }) {
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      <select className="input" defaultValue={defaultValue} onChange={(e) => onChange?.(e.target.value)}>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

export function Toggle({ label, checked }: { label: string; checked: boolean }) {
  return (
    <label className="toggle-row">
      <span>{label}</span>
      <input type="checkbox" className="toggle" defaultChecked={checked} />
    </label>
  );
}

const tones: Record<string, string> = {
  green: "badge-green",
  red: "badge-red",
  violet: "badge-violet",
  cyan: "badge-cyan",
  gray: "badge-gray",
};

export function Badge({ tone = "gray", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={`badge ${tones[tone] ?? tones.gray}`}>{children}</span>;
}

export function EmptyState({ title, note }: { title: string; note?: string }) {
  return (
    <div className="empty">
      <span className="empty-icon">◎</span>
      <p>{title}</p>
      {note && <small>{note}</small>}
    </div>
  );
}

export function PageHead({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}
