export default function PageHeading({ eyebrow, title, description, children }) {
  return (
    <div className="mx-auto mb-8 max-w-3xl text-center animate-rise">
      <p className="eyebrow mb-3">{eyebrow}</p>
      <h1 className="text-3xl font-black tracking-[-0.045em] text-ink sm:text-5xl">{title}</h1>
      {description && <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted sm:text-lg">{description}</p>}
      {children}
    </div>
  );
}
