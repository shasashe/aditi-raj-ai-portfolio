import Link from "next/link";
import { ArrowDown, ArrowUpRight, Mail } from "lucide-react";
import content from "@/data/content.json";
import Field from "@/components/Field";
import Pillars from "@/components/Pillars";
import Plate from "@/components/Plate";
import Flow from "@/components/Flow";
import Rail from "@/components/Rail";
import Deck from "@/components/Deck";
import { CountUp, Words } from "@/components/Motion";

const { profile, projects, experience, publications, skills, achievements, certificates, interests } = content;
const esg = projects[0];

/** Every section opens the same way. */
function Head({ n, label, title, note }: { n: string; label: string; title: string; note?: string }) {
  return (
    <header className="mb-12 max-w-3xl">
      <p className="meta flex items-center gap-3"><span aria-hidden className="h-px w-10 bg-current" />{n} · {label}</p>
      <h2 className="display h2 mt-4"><Words text={title} /></h2>
      {note && <p className="mt-4 text-soft">{note}</p>}
    </header>
  );
}

export default function Home() {
  const [first, second] = profile.headline.split(". ");
  const person = { "@context": "https://schema.org", "@type": "Person", name: profile.name, jobTitle: "AI Engineer", email: `mailto:${profile.email}`, alumniOf: profile.education.school, sameAs: [profile.github, profile.linkedin] };
  let letter = 0;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <div className="intro" aria-hidden>
        <b className="display text-4xl"><span>Aditi Raj</span></b><i />
        <b className="meta"><span>{profile.identity}</span></b>
        <em className="count" />
      </div>

      <section className="hero on-dark relative isolate overflow-hidden text-ink">
        <div aria-hidden className="aurora"><i /><i /><i /></div>
        <div className="wrap grid min-h-[calc(100svh-4rem)] items-center gap-6 py-6 lg:gap-10 lg:py-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="min-w-0">
            <p className="meta">{profile.identity} · {profile.focus}</p>
            <h1 className="mt-4">
              <span className="sr-only">{profile.name}</span>
              <span aria-hidden className="name display">
                {profile.name.split(" ").map((word) => (
                  <span key={word} className="block">
                    {word.split("").map((ch, i) => <span key={i}><span style={{ animationDelay: `${1.35 + letter++ * 0.06}s` }}>{ch}</span></span>)}
                  </span>
                ))}
              </span>
            </h1>
            <p className="display mt-5 text-[clamp(1.35rem,2.3vw,2rem)] leading-snug">
              <span className="hero-line"><span>{first}.</span></span>
              <span className="hero-line"><span className="text-rose">{second}</span></span>
            </p>
            <p className="mt-4 max-w-md text-soft">{profile.statement}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#work" className="btn btn-solid">Explore projects <ArrowDown size={16} /></a>
              <a href="#contact" className="btn">Get in touch <ArrowUpRight size={16} /></a>
            </div>
            <p className="meta mt-6">{profile.positioning}</p>
          </div>
          <div className="order-first min-w-0 lg:order-none"><Field /></div>
        </div>
      </section>

      <section id="about" className="bg-blush py-20 md:py-28">
        <div className="wrap">
          <Head n="01" label="About" title="Between building things and asking whether they work." />
          <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
            <div className="reveal space-y-5 text-lg">{profile.about.map((p) => <p key={p}>{p}</p>)}</div>
            <dl className="reveal card-plain space-y-5 self-start p-7 text-sm">
              <div><dt className="meta">Education</dt><dd>{profile.education.degree}<br />{profile.education.school} · {profile.education.period}</dd></div>
              <div><dt className="meta">Internships</dt><dd>Tokyo · New Delhi · Remote</dd></div>
              <div><dt className="meta">Focus</dt><dd>{profile.focus}</dd></div>
              <div><dt className="meta">Now building</dt><dd><Link className="link" href="/work/udyamai">UdyamAI</Link></dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section id="sustainability" className="on-berry bg-berry py-20 text-ink md:py-28">
        <div className="wrap">
          <Head n="02" label="Sustainability & ESG" title="Sustainability claims deserve answers backed by evidence." note="At Estoma Co. Ltd. in Tokyo, through the METI Government of Japan Global Internship Program, I designed and built an AI system that helps answer ESG questionnaires for supply-chain and sustainability compliance." />
          <dl className="reveal grid gap-6 sm:grid-cols-2">
            {esg.metrics.map(([v, l]) => (
              <div key={l} className="flex flex-col-reverse border-t border-ink/35 pt-4">
                <dt className="meta">{l}</dt>
                <dd className="display text-[clamp(3.5rem,8vw,6rem)] leading-none"><CountUp value={v} /></dd>
              </div>
            ))}
          </dl>
          <div className="reveal mt-12"><Pillars /></div>
          <div className="reveal on-white mt-10"><Flow title={esg.flowTitle} steps={esg.flow} /></div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
            <p className="max-w-xl text-sm text-soft">Also in sustainability: Top 10 Regional Round Winner, SAP HackFest 2025, Sustainable Business theme (team Data Rangers).</p>
            <Link href={`/work/${esg.slug}`} className="btn btn-solid">Read the ESG case study <ArrowUpRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section id="work" className="work-section">
        <Rail head={<Head n="03" label="Selected work" title="Five works, from retrieval systems to survey data." />}>
            {projects.map((p, i) => (
              <article key={p.slug} className={`reveal card-plain flex min-w-0 flex-col overflow-hidden ${i === 0 ? "md:col-span-2 lg:grid lg:grid-cols-2" : ""}`}>
                <Link href={`/work/${p.slug}`} className={`work block overflow-hidden ${i === 0 ? "featured-art" : ""}`} tabIndex={-1} aria-hidden>
                  <Plate slug={p.slug} light={i % 3 === 1} />
                </Link>
                <div className="card-body flex flex-1 flex-col p-6 md:p-8">
                  <p className="meta">{String(i + 1).padStart(2, "0")} · {p.category}</p>
                  <h3 className="display mt-3 text-2xl md:text-3xl"><Link href={`/work/${p.slug}`} className="hover:text-berry">{p.title}</Link></h3>
                  {p.tagline && <p className="display mt-1 text-lg text-berry">{p.tagline}</p>}
                  <p className="mt-3 text-soft">{p.summary}</p>
                  <dl className="mt-auto grid grid-cols-2 gap-5 pt-6">
                    {p.metrics.map(([v, l]) => <div key={l} className="flex flex-col-reverse justify-end border-t border-ink/15 pt-3"><dt className="text-xs text-soft">{l}</dt><dd className="display text-3xl text-berry"><CountUp value={v} /></dd></div>)}
                  </dl>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <p className="meta">{p.period}</p>
                    <Link href={`/work/${p.slug}`} className="btn">Case study<span className="sr-only">: {p.title}</span> <ArrowUpRight size={16} /></Link>
                  </div>
                </div>
              </article>
            ))}
        </Rail>
      </section>

      <section id="experience" className="bg-blush py-20 md:py-28">
        <div className="wrap">
          <Head n="04" label="Experience" title="Tokyo, New Delhi and open source." />
          <Deck jobs={experience} />
        </div>
      </section>

      <section id="research" className="py-20 md:py-28">
        <div className="wrap">
          <Head n="05" label="Research" title="Publications and conference work." />
          <div className="grid gap-6 lg:grid-cols-3">
            {publications.map((p, i) => (
              <article key={p.title} className="reveal card-plain flex flex-col p-7">
                <p className="meta">[{i + 1}] {p.status} · {p.area}</p>
                <h3 className="display mt-3 text-2xl">{p.title}</h3>
                <p className="mt-3 text-sm text-soft">{p.text}</p>
                {i === 0 && <Link href="/work/fake-review-detection" className="link mt-3 inline-block py-1 text-sm">Methodology and results</Link>}
                <p className="mt-auto border-t border-ink/15 pt-4 text-sm text-berry">{p.venue}{p.outlet && <><br /><em>{p.outlet}</em></>}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="skills" className="bg-blush py-20 md:py-28">
        <div className="wrap">
          <Head n="06" label="Technical skills" title="Tools I have worked with." />
          <div className="grid gap-5 md:grid-cols-2">
            {skills.map(([group, list]) => (
              <div key={group as string} className="reveal card-plain p-6 md:last:col-span-2">
                <h3 className="meta">{group}</h3>
                <ul className="chips mt-4 flex flex-wrap gap-2">{(list as string[]).map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="recognition" className="py-20 md:py-28">
        <div className="wrap">
          <Head n="07" label="Recognition" title="Achievements and certifications." />
          <ul className="grid gap-x-10 md:grid-cols-2">
            {achievements.map(([year, title, by]) => (
              <li key={title} className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-ink/15 py-4">
                <span className="meta pt-1 text-berry">{year}</span>
                <span>{title}<span className="block text-sm text-soft">{by}</span></span>
              </li>
            ))}
          </ul>
          <h3 className="meta mt-12">Certifications</h3>
          <ul className="mt-4 grid gap-5 md:grid-cols-3">{certificates.map(([y, t, by]) => <li key={t} className="card-plain p-5"><span className="font-medium">{t}</span><span className="mt-1 block text-sm text-soft">{by}, {y}</span></li>)}</ul>
        </div>
      </section>

      <section aria-labelledby="int" className="bg-blush py-20 md:py-28">
        <div className="wrap">
          <header className="mb-12 max-w-3xl">
            <p className="meta flex items-center gap-3"><span aria-hidden className="h-px w-10 bg-current" />08 · Current explorations</p>
            <h2 id="int" className="display h2 mt-4"><Words text="Questions I want to keep working on." /></h2>
            <p className="mt-4 text-soft">Interests and directions, not completed research.</p>
          </header>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {interests.map(([t, d], n) => (
              <li key={t} className={`tile p-6 ${n === 0 ? "featured" : ""}`}><h3 className="display text-xl">{t}</h3><p className="mt-3 text-sm">{d}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <section id="contact" className="on-dark bg-night py-20 text-ink md:py-28">
        <div className="wrap">
          <Head n="09" label="Contact" title="Let’s talk about what you are building or studying." note="Open to conversations about AI and machine learning roles, sustainability and ESG technology, research, academic collaboration and graduate study." />
          <a href={`mailto:${profile.email}`} className="display flex items-center gap-4 text-[clamp(1.05rem,3.2vw,2.4rem)]"><Mail className="shrink-0" /> <span className="link min-w-0 [overflow-wrap:anywhere]">{profile.email}</span></a>
          <p className="meta mt-10">{profile.name}</p>
          <ul className="mt-4 flex flex-wrap gap-3">
            <li><a className="btn" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={16} /></a></li>
            <li><a className="btn" href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={16} /></a></li>
          </ul>
        </div>
      </section>
    </>
  );
}
