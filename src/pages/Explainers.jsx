import { Link, useParams } from "react-router-dom";
import { Explainer, ExplainerScene } from "../components/Explainer.jsx";
import { Icon } from "../components/Icon.jsx";
import { Crumbs, LevelChip, PageHead, usePageMeta } from "../components/ui.jsx";
import { findCourse } from "../lib/data.js";
import { EXPLAINERS, findExplainer } from "../lib/explainers.js";
import { NotFound } from "./System.jsx";

/* Lessons that embed an explainer, as links */
const lessonLinks = ex => ex.lessons.map(([slug, title]) => {
  const c = findCourse(slug), l = c && c.lessons.find(x => x.title === title);
  return l ? { key: l.key, to: `/learn/${slug}/${l.id}`, title, course: c.title } : null;
}).filter(Boolean);

export default function Explainers() {
  usePageMeta("Visual Explainers", "Animated, step-through diagrams by MND CODE Academy that show how security and networking really work.");
  return (
    <>
      <PageHead eyebrow="Visual explainers" title="See it happen, one step at a time." lead="Animated diagrams designed by MND CODE Academy. Step through each one at your own pace, or press play. They also appear inside the matching course lessons." crumbs={[["Home", "/"], ["Visual explainers", ""]]} />
      <section className="section-tight" style={{ paddingBottom: "clamp(56px,8vw,104px)" }}><div className="wrap">
        <div className="grid g2">{EXPLAINERS.map(ex => (
          <Link key={ex.id} className="card card-link stack" to={"/explainers/" + ex.id} style={{ color: "var(--text)", textDecoration: "none" }}>
            <div className="xp-thumb"><ExplainerScene ex={ex} step={ex.thumb} still /></div>
            <div className="row"><LevelChip level={ex.level} /><span className="chip">{ex.steps.length} steps</span><span className="chip">≈{ex.minutes} min</span></div>
            <h3>{ex.title}</h3><p className="small muted">{ex.summary}</p>
            <span className="course-foot">Start explainer <Icon name="arrow" style={{ width: 18, height: 18 }} /></span>
          </Link>
        ))}</div>
        <p className="small muted" style={{ marginTop: 24 }}>More explainers are on the way for every 2027 course.</p>
      </div></section>
    </>
  );
}

export function ExplainerPage() {
  const { id } = useParams();
  const ex = findExplainer(id);
  usePageMeta(ex ? ex.title + " — Visual explainer" : "Explainer not found", ex ? ex.summary : "");
  if (!ex) return <NotFound />;
  const used = lessonLinks(ex);
  const others = EXPLAINERS.filter(x => x.id !== ex.id);
  return (
    <section className="section-tight" style={{ paddingBottom: "clamp(56px,8vw,104px)" }}><div className="wrap">
      <Crumbs list={[["Home", "/"], ["Visual explainers", "/explainers"], [ex.title, ""]]} />
      <div className="row" style={{ marginTop: 8 }}><LevelChip level={ex.level} /><span className="chip">{ex.steps.length} steps</span><span className="chip">≈{ex.minutes} min</span></div>
      <h1 style={{ fontSize: "clamp(1.8rem,3.6vw,2.6rem)", margin: "14px 0 10px" }}>{ex.title}</h1>
      <p className="lead" style={{ marginBottom: 28 }}>{ex.summary}</p>
      <Explainer ex={ex} />
      <div className="grid g2" style={{ marginTop: 32, gap: 24 }}>
        {used.length > 0 && <div className="card stack"><h3>Used in these lessons</h3>
          <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{used.map(u => <li key={u.key}><Link to={u.to}>{u.title}</Link> <span className="dim">· {u.course}</span></li>)}</ul></div>}
        {others.length > 0 && <div className="card stack"><h3>More explainers</h3>
          <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{others.map(o => <li key={o.id}><Link to={"/explainers/" + o.id}>{o.title}</Link></li>)}</ul></div>}
      </div>
    </div></section>
  );
}
