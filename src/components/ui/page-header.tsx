interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
}

export default function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <div className="space-y-3">
      <span className="eyebrow">{eyebrow}</span>
      <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h1>
      {description ? <p className="max-w-xl text-base leading-relaxed text-slate-400">{description}</p> : null}
    </div>
  );
}
