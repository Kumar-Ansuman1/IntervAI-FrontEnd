export default function PageHeading({ eyebrow, title, description, children }) {
  return (
    <div className="animate-rise mx-auto mb-9 max-w-3xl text-center">
      <p className="eyebrow mb-4">{eyebrow}</p>
      <h1 className="text-3xl font-black tracking-[-0.055em] text-ink sm:text-5xl">{title}</h1>
      {description && <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted">{description}</p>}
      {children}
    </div>
  );
}
