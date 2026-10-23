export default function AuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md px-6 pt-36 pb-24 lg:pt-44">
      <div className="rounded-lg border border-ink/10 bg-white p-8 shadow-sm sm:p-10">
        <h1 className="font-serif text-3xl text-ink">{title}</h1>
        <p className="mt-2 text-ink/70">{description}</p>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
