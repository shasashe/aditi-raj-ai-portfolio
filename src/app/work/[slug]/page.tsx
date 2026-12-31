import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import content from "@/data/content.json";
import Plate from "@/components/Plate";
import { CountUp, Words } from "@/components/Motion";
import Flow from "@/components/Flow";
import { Calculator, GraphDemo } from "@/components/Demos";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => content.projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = content.projects.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary } : {};
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="reveal grid gap-4 border-t border-ink/15 py-10 md:grid-cols-[1fr_3fr]">
      <h2 className="meta pt-1">{label}</h2>
      <div className="max-w-3xl">{children}</div>
    </section>
  );
}
const List = ({ items }: { items: string[] }) => <ul className="list-disc space-y-3 pl-5">{items.map((x) => <li key={x}>{x}</li>)}</ul>;

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const i = content.projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = content.projects[i];
  const next = content.projects[(i + 1) % content.projects.length];
  const table = "status_table" in p ? p.status_table : undefined;
  return (
    <article className="pb-10 md:pb-16">
      <header className="on-berry case-head">
        <div className="wrap">
          <Link href="/#work" className="link meta mb-10 inline-flex items-center gap-2 py-2"><ArrowLeft size={14} /> All work</Link>
          <p className="meta">Case study {String(i + 1).padStart(2, "0")} · {p.category}</p>
          <h1 className="display mt-4 text-[clamp(2.1rem,6vw,4.5rem)]"><Words text={p.title} /></h1>
          {p.tagline && <p className="display mt-3 text-2xl">{p.tagline}</p>}
          <dl className="mt-8 grid gap-6 text-sm sm:grid-cols-3">
            <div><dt className="meta">Context</dt><dd>{p.org}</dd></div>
            <div><dt className="meta">Timeline</dt><dd>{p.period}</dd></div>
            <div><dt className="meta">Status</dt><dd>{p.status}</dd></div>
          </dl>
        </div>
      </header>
      <div className="wrap">
      <div className="case-art my-10"><Plate slug={p.slug} /></div>
      <Block label="Overview"><p className="display text-2xl leading-relaxed">{p.overview}</p></Block>
      <Block label="Problem"><p>{p.problem}</p></Block>
      <Block label="Objective"><p>{p.objective}</p></Block>
      <Block label="My contribution"><List items={p.contribution} /></Block>
      <Block label="Technical approach"><p>{p.approach}</p></Block>
      <div className="reveal space-y-6 pb-10">
        <Flow title={p.flowTitle} steps={p.flow} />
        {p.slug === "esg-automation" && <GraphDemo />}
        {p.slug === "udyamai" && <Calculator />}
      </div>
      <Block label="Technology"><p className="display text-2xl">{p.stack.join(" · ")}</p></Block>
      <Block label="Outcomes">
        <dl className="mb-6 flex flex-wrap gap-10">
          {p.metrics.map(([v, l]) => <div key={l} className="flex flex-col-reverse"><dt className="text-sm text-soft">{l}</dt><dd className="display text-5xl"><CountUp value={v} /></dd></div>)}
        </dl>
        <List items={p.results} />
      </Block>
      {table && (
        <Block label="State of development">
          <dl>{table.map(([k, v]) => <div key={k} className="border-b border-ink/15 py-4 first:pt-0"><dt className="display text-xl">{k}</dt><dd className="mt-1 text-soft">{v}</dd></div>)}</dl>
        </Block>
      )}
      <Block label="Key takeaway"><p>{p.takeaway}</p></Block>
      <Block label="Limitations"><p>{p.limitations}</p></Block>
      <Link href={`/work/${next.slug}`} className="group mt-6 flex items-center justify-between gap-4 border-y border-ink/30 py-10">
        <span><span className="meta block">Next work</span><span className="display text-3xl group-hover:text-berry md:text-5xl">{next.title}</span></span>
        <ArrowRight className="shrink-0 transition-transform group-hover:translate-x-2" />
      </Link>
      </div>
    </article>
  );
}
