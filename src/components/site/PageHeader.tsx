import { FadeIn } from "./FadeIn";

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-10 pt-14 sm:px-8 sm:pt-20">
      <FadeIn>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-3 text-4xl leading-tight text-foreground sm:text-6xl">{title}</h1>
        {children}
      </FadeIn>
    </section>
  );
}
