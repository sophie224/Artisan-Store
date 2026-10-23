export default function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className="text-sm uppercase tracking-widest text-accent">{eyebrow}</p>}
      <h2 className="mt-3 font-serif text-3xl text-ink sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-lg leading-relaxed text-ink/70">{description}</p>}
    </div>
  );
}
