import { Icon } from "../components/Icon.jsx";
import { PageHead, usePageMeta } from "../components/ui.jsx";
import { GUIDES } from "../lib/data.js";

export default function Guides() {
  usePageMeta("Interactive Guides", "Free interactive guides to networking, internet security, system design, algorithms, electronics, Arduino, ESP32 and robotics.");
  const groups = [...new Set(GUIDES.map(g => g.group))];
  return (
    <>
      <PageHead eyebrow="Interactive guides" title="Learn by watching it work." lead="Free interactive sites with animated diagrams and 3D models that pair well with our courses. Each one opens in a new tab." crumbs={[["Home", "/"], ["Interactive guides", ""]]} />
      {groups.map((grp, gi) => (
        <section className="section-tight" key={grp} style={gi === groups.length - 1 ? { paddingBottom: "clamp(56px,8vw,104px)" } : undefined}><div className="wrap">
          <div className="sec-head" style={{ marginBottom: 20 }}><span className="eyebrow">{grp}</span></div>
          <div className="grid g3">{GUIDES.filter(g => g.group === grp).map(g => (
            <a key={g.id} className="card card-link stack" href={g.url} target="_blank" rel="noopener noreferrer">
              <span className="icon-box"><Icon name={g.icon} /></span>
              <h3>{g.title}</h3><p className="small muted">{g.desc}</p>
              <span className="course-foot">Open guide <Icon name="arrow" style={{ width: 18, height: 18 }} /></span>
            </a>
          ))}</div>
        </div></section>
      ))}
      <div className="wrap"><p className="xs dim" style={{ marginBottom: 40 }}>These are external sites, not run by MND CODE. Most were created by Dilum Sanjaya.</p></div>
    </>
  );
}
