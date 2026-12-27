import { Icon } from "../components/Icon.jsx";
import { PageHead, ProjectCard, usePageMeta } from "../components/ui.jsx";
import { LIVE_LABS, PROJECTS } from "../lib/data.js";

export default function Projects() {
  usePageMeta("Projects", "Live vendor labs and example guided projects from MND CODE courses: network design, VLAN routing, cloud architecture, Linux hardening and authorized web assessment.");
  return (
    <>
      <PageHead eyebrow="Projects" title="Guided projects with real deliverables." lead="Practise on live labs, then work through educational example briefs used in the courses. They are not client work." crumbs={[["Home", "/"], ["Projects", ""]]} />
      <section className="section-tight" id="live-labs"><div className="wrap">
        <div className="sec-head" style={{ marginBottom: 20 }}><span className="eyebrow">Live labs</span><h2>Practise on real consoles</h2><p className="muted">Eight live networking and security labs. Each opens in a new tab on networkershome.com.</p></div>
        <div className="grid g3">{LIVE_LABS.map((l, i) => (
          <a key={l.id} className="card card-link stack" href={l.url} target="_blank" rel="noopener noreferrer">
            <div className="row between"><span className="icon-box"><Icon name={l.icon} /></span><span className="mono xs dim">{String(i + 1).padStart(2, "0")}</span></div>
            <h3>{l.title}</h3><p className="small muted">{l.desc}</p>
            <span className="course-foot">Open live lab <Icon name="arrow" style={{ width: 18, height: 18 }} /></span>
          </a>
        ))}</div>
      </div></section>
      <section className="section-tight" style={{ paddingBottom: "clamp(56px,8vw,104px)" }}><div className="wrap">
        <div className="sec-head" style={{ marginBottom: 20 }}><span className="eyebrow">Guided projects</span></div>
        <div className="grid g3">{PROJECTS.map(p => <ProjectCard key={p.title} p={p} />)}</div>
      </div></section>
    </>
  );
}
