"use client";

import Link from "next/link";
import Nav from "@/components/Nav";
import UmbrellaFooter from "@/components/home/UmbrellaFooter";
import { localePath, useLang, useT } from "@/lib/i18n";

/* 2026-27 Family Interest Survey results, /survey-results and
   /es/survey-results. Numbers come from Senn-PAC-Survey-Results-2026-27.pdf
   (71 submissions, 2 tests and 1 duplicate removed, 68 families). The PDF in
   /public is the printable version of this page. */

const PDF = "/Senn-PAC-Survey-Results-2026-27.pdf";

type Bar = [label: string, pct: number];

const C = {
  en: {
    eyebrow: "Family Interest Survey · 2026-27",
    title: "What 68 Senn families told us",
    lede:
      "Responses came in from Sept 24 to Nov 10, 2026. These answers guide how the PAC recommends spending Title I family engagement funds this year. Thank you to every family who answered.",
    pdf: "Download the full report (PDF)",
    stats: [
      ["68", "families responded"],
      ["82%", "want to stay connected with the PAC"],
      ["18", "families ready to get involved"],
      ["85%", "had heard of the PAC before"],
    ],
    focusTitle: "What families want the PAC to focus on",
    focusNote: "Each family picked up to 3 topics.",
    focus: [
      ["College applications and career planning", 60],
      ["Student mental health and well-being", 57],
      ["Family arts, culture and community events", 47],
      ["FAFSA and financial aid", 35],
      ["Know Your Rights (immigration, housing, special ed)", 25],
      ["Technology help (school apps, email, internet safety)", 22],
      ["Reading report cards and test scores", 12],
      ["English and literacy classes for parents", 12],
    ] as Bar[],
    whenTitle: "When families can come",
    when: [
      ["Virtual works best", 60],
      ["Weekday evenings (4 to 8 PM)", 35],
      ["Saturday mornings (8 to 11 AM)", 24],
      ["Saturday afternoons (12 to 3 PM)", 22],
      ["Weekday mornings (8 to 11 AM)", 16],
      ["Weekday afternoons (12 to 3 PM)", 1],
    ] as Bar[],
    blockTitle: "What gets in the way",
    block: [
      ["Work schedule", 76],
      ["Didn't know events were happening", 21],
      ["Childcare", 10],
      ["Events don't apply to my family", 9],
      ["Transportation", 7],
      ["Language barrier", 4],
    ] as Bar[],
    hearTitle: "How families want to hear from us",
    hear: [
      ["Email", 90],
      ["Text message", 29],
      ["Social media (Facebook, Instagram)", 13],
      ["School flyer", 12],
      ["WhatsApp", 7],
    ] as Bar[],
    checkAll: "Check all that apply.",
    meansTitle: "What this means for the PAC",
    means: [
      ["Lead with college and career, and mental health.", "Same top two as last spring. A third of families also want FAFSA help."],
      ["Go where families can be.", "3 in 4 say work keeps them away. Virtual and weekday evenings come first, Saturday mornings next."],
      ["Email is the main line.", "90% want email. 1 in 5 didn't know events were happening, so the gap is reach, not interest."],
      ["Widen who we hear from.", "9 in 10 answers came in English. 5 of the 6 Spanish-speaking families asked for English and literacy classes for parents."],
    ],
    changeTitle: "What changed since last spring",
    changeLede:
      "Same questions, two rounds. Spring 2026: 100 families, mostly at Report Card Pick-Up. Fall 2026: 68 families, online.",
    change: [
      ["59% → 85%", "had heard of the PAC"],
      ["45% → 60%", "say virtual works best"],
      ["49% → 29%", "want text messages"],
      ["8 → 3", "languages families answered in"],
    ],
    changeNote:
      "The two rounds were collected differently, so read changes as direction, not precision. In person reached more languages: 8 last spring, 3 online this fall.",
    lastYear: "See last year's report (2025-26)",
    source:
      "Source: Senn PAC Family Interest Survey 2026-27, 71 submissions. 2 test entries and 1 duplicate removed, leaving 68 families. Multi-select questions add up to more than 100%.",
    getInvolved: "Want to help with what's next?",
    joinCta: "Join the PAC list",
  },
  es: {
    eyebrow: "Encuesta de Intereses Familiares · 2026-27",
    title: "Lo que nos dijeron 68 familias de Senn",
    lede:
      "Las respuestas llegaron del 24 de septiembre al 10 de noviembre de 2026. Estas respuestas guían cómo el CAP recomienda gastar los fondos de Título I para la participación familiar este año. Gracias a cada familia que respondió.",
    pdf: "Descargar el informe completo (PDF, en inglés)",
    stats: [
      ["68", "familias respondieron"],
      ["82%", "quieren mantenerse en contacto con el CAP"],
      ["18", "familias listas para participar"],
      ["85%", "ya habían oído del CAP"],
    ],
    focusTitle: "En qué quieren las familias que se enfoque el CAP",
    focusNote: "Cada familia eligió hasta 3 temas.",
    focus: [
      ["Solicitudes universitarias y planificación profesional", 60],
      ["Salud mental y bienestar estudiantil", 57],
      ["Eventos familiares de arte, cultura y comunidad", 47],
      ["FAFSA y ayuda financiera", 35],
      ["Conozca Sus Derechos (inmigración, vivienda, educación especial)", 25],
      ["Ayuda con tecnología (aplicaciones escolares, correo, seguridad en internet)", 22],
      ["Cómo leer boletas de calificaciones y resultados de exámenes", 12],
      ["Clases de inglés y alfabetización para padres", 12],
    ] as Bar[],
    whenTitle: "Cuándo pueden asistir las familias",
    when: [
      ["Virtual es lo mejor", 60],
      ["Entre semana por la tarde-noche (4 a 8 PM)", 35],
      ["Sábados por la mañana (8 a 11 AM)", 24],
      ["Sábados por la tarde (12 a 3 PM)", 22],
      ["Entre semana por la mañana (8 a 11 AM)", 16],
      ["Entre semana al mediodía (12 a 3 PM)", 1],
    ] as Bar[],
    blockTitle: "Qué les impide asistir",
    block: [
      ["Horario de trabajo", 76],
      ["No sabían que había eventos", 21],
      ["Cuidado de niños", 10],
      ["Los eventos no aplican a mi familia", 9],
      ["Transporte", 7],
      ["Barrera del idioma", 4],
    ] as Bar[],
    hearTitle: "Cómo quieren las familias recibir noticias",
    hear: [
      ["Correo electrónico", 90],
      ["Mensaje de texto", 29],
      ["Redes sociales (Facebook, Instagram)", 13],
      ["Volante de la escuela", 12],
      ["WhatsApp", 7],
    ] as Bar[],
    checkAll: "Podían marcar varias opciones.",
    meansTitle: "Qué significa esto para el CAP",
    means: [
      ["Empezar con universidad y carrera, y salud mental.", "Los mismos dos temas principales que la primavera pasada. Un tercio de las familias también quiere ayuda con FAFSA."],
      ["Ir a donde las familias pueden estar.", "3 de cada 4 dicen que el trabajo no les permite asistir. Primero virtual y entre semana por la tarde-noche, después los sábados por la mañana."],
      ["El correo electrónico es la vía principal.", "El 90% prefiere correo. 1 de cada 5 no sabía que había eventos, así que lo que falta es alcance, no interés."],
      ["Escuchar a más familias.", "9 de cada 10 respuestas llegaron en inglés. 5 de las 6 familias de habla hispana pidieron clases de inglés y alfabetización para padres."],
    ],
    changeTitle: "Qué cambió desde la primavera",
    changeLede:
      "Las mismas preguntas, dos rondas. Primavera 2026: 100 familias, la mayoría en la Entrega de Boletas. Otoño 2026: 68 familias, en línea.",
    change: [
      ["59% → 85%", "ya habían oído del CAP"],
      ["45% → 60%", "dicen que virtual es lo mejor"],
      ["49% → 29%", "quieren mensajes de texto"],
      ["8 → 3", "idiomas en que respondieron las familias"],
    ],
    changeNote:
      "Las dos rondas se hicieron de forma distinta, así que los cambios muestran una dirección, no una medida exacta. En persona llegamos a más idiomas: 8 la primavera pasada, 3 en línea este otoño.",
    lastYear: "Ver el informe del año pasado (2025-26, en inglés)",
    source:
      "Fuente: Encuesta de Intereses Familiares del CAP de Senn 2026-27, 71 respuestas. Se quitaron 2 pruebas y 1 duplicado, quedando 68 familias. Las preguntas de opción múltiple suman más del 100%.",
    getInvolved: "¿Quiere ayudar con lo que sigue?",
    joinCta: "Unirse a la lista del CAP",
  },
};

function Bars({ title, note, rows }: { title: string; note: string; rows: Bar[] }) {
  return (
    <div className="sr-card">
      <h3>{title}</h3>
      <p className="sr-note">{note}</p>
      <ul className="sr-bars">
        {rows.map(([label, pct]) => (
          <li key={label}>
            <div className="sr-bar-top">
              <span>{label}</span>
              <b>{pct}%</b>
            </div>
            <div className="sr-track">
              <div className="sr-fill" style={{ width: `${Math.max(pct, 1)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SurveyResults() {
  const lang = useLang();
  const t = useT();
  const c = C[lang];
  const path = (p: string) => localePath(lang, p);

  return (
    <>
      <style>{`
        .sr-hero { padding: 2.5rem 0 1rem; }
        .sr-hero .lede { max-width: 62ch; }
        .sr-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1.5rem; }
        .sr-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 2rem 0 2.5rem; }
        .sr-stat { background: var(--green); color: var(--white); border-radius: var(--r); padding: 1.4rem 1.25rem; }
        .sr-stat b { display: block; font-size: clamp(2rem, 4vw, 2.8rem); font-weight: 900; color: var(--gold); line-height: 1; }
        .sr-stat span { display: block; margin-top: 0.5rem; font-size: 0.95rem; opacity: 0.92; line-height: 1.35; }
        .sr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
        .sr-card { background: var(--white); border: 1px solid var(--line); border-radius: var(--r); padding: 1.5rem; }
        .sr-card h3 { margin-bottom: 0.2rem; }
        .sr-note { color: var(--ink-60); font-size: 0.85rem; margin-bottom: 1rem; }
        .sr-bars { list-style: none; display: grid; gap: 0.7rem; }
        .sr-bar-top { display: flex; justify-content: space-between; gap: 1rem; font-size: 0.92rem; line-height: 1.3; }
        .sr-bar-top b { color: var(--green); }
        .sr-track { height: 8px; background: var(--green-soft); border-radius: 99px; margin-top: 0.3rem; overflow: hidden; }
        .sr-fill { height: 100%; background: var(--green-mid); border-radius: 99px; }
        .sr-section { padding: 3rem 0 0; }
        .sr-means { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1.25rem; }
        .sr-mean { background: var(--gold-soft); border-radius: var(--r); padding: 1.25rem 1.4rem; display: flex; gap: 0.9rem; }
        .sr-mean .n { flex: none; width: 2rem; height: 2rem; border-radius: 99px; background: var(--green); color: var(--white); display: grid; place-items: center; font-weight: 800; }
        .sr-mean h4 { font-size: 1.02rem; margin-bottom: 0.25rem; }
        .sr-mean p { color: var(--ink-60); font-size: 0.95rem; }
        .sr-change { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-top: 1.25rem; }
        .sr-change div { border-top: 3px solid var(--gold); padding-top: 0.75rem; }
        .sr-change b { display: block; font-size: 1.6rem; font-weight: 900; color: var(--green); }
        .sr-change span { color: var(--ink-60); font-size: 0.92rem; }
        .sr-fine { color: var(--ink-60); font-size: 0.82rem; margin-top: 1.25rem; max-width: 80ch; }
        .sr-cta { margin: 3rem 0 4rem; background: var(--green); color: var(--white); border-radius: var(--r-lg); padding: 2rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .sr-cta h3 { color: var(--white); font-size: 1.4rem; }
        .sr-outline { background: transparent; color: var(--green); box-shadow: inset 0 0 0 2px var(--green); }
        @media (max-width: 800px) {
          .sr-stats, .sr-change { grid-template-columns: 1fr 1fr; }
          .sr-grid, .sr-means { grid-template-columns: 1fr; }
        }
      `}</style>
      <Nav
        links={[
          { href: path("/#groups"), label: t.nav.groups },
          { href: path("/#calendar"), label: t.nav.events },
          { href: path("/#join"), label: t.nav.join, pill: true },
        ]}
        brandHref={path("/")}
        switchTo={localePath(lang === "en" ? "es" : "en", "/survey-results")}
      />
      <main>
        <div className="wrap">
          <section className="sr-hero">
            <p className="eyebrow">{c.eyebrow}</p>
            <h1 className="page-title">{c.title}</h1>
            <p className="lede">{c.lede}</p>
            <div className="sr-actions">
              <a href={PDF} className="btn btn-gold" download>
                {c.pdf}
              </a>
              <Link href="/survey-report" className="btn sr-outline">
                {c.lastYear}
              </Link>
            </div>
          </section>

          <div className="sr-stats">
            {c.stats.map(([n, label]) => (
              <div key={label} className="sr-stat">
                <b>{n}</b>
                <span>{label}</span>
              </div>
            ))}
          </div>

          <div className="sr-grid">
            <Bars title={c.focusTitle} note={c.focusNote} rows={c.focus} />
            <Bars title={c.whenTitle} note={c.checkAll} rows={c.when} />
            <Bars title={c.blockTitle} note={c.checkAll} rows={c.block} />
            <Bars title={c.hearTitle} note={c.checkAll} rows={c.hear} />
          </div>

          <section className="sr-section">
            <h2>{c.meansTitle}</h2>
            <div className="sr-means">
              {c.means.map(([head, body], i) => (
                <div key={head} className="sr-mean">
                  <span className="n">{i + 1}</span>
                  <div>
                    <h4>{head}</h4>
                    <p>{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="sr-section">
            <h2>{c.changeTitle}</h2>
            <p className="lede" style={{ maxWidth: "62ch" }}>{c.changeLede}</p>
            <div className="sr-change">
              {c.change.map(([n, label]) => (
                <div key={label}>
                  <b>{n}</b>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <p className="sr-fine">{c.changeNote}</p>
            <p className="sr-fine">{c.source}</p>
          </section>

          <div className="sr-cta">
            <h3>{c.getInvolved}</h3>
            <Link href={path("/#join")} className="btn btn-gold">
              {c.joinCta}
            </Link>
          </div>
        </div>
      </main>
      <UmbrellaFooter />
    </>
  );
}
