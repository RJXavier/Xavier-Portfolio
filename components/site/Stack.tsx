import { SKILLS } from "@/lib/portfolio";
import Reveal from "./Reveal";

export default function Stack() {
  return (
    <section id="stack" className="panel-wrap">
      <div className="panel glass">
      <div className="wrap">
        <Reveal>
          <span className="eyebrow s-1"><i aria-hidden="true" />02 · stack</span>
          <h2 className="h2">my tech stack</h2>
          <p className="lede">tools i work with, saved onto memory cards.</p>
        </Reveal>
        <div className="stack-grid">
          {SKILLS.map((group, i) => (
            <Reveal key={group.title} delay={i * 70}>
              <article className={`mem-card tone-${group.tone}`}>
                <span className="mem-glow" aria-hidden="true" />
                <div className="mem-shell">
                  <div className="mem-face">
                    <span className="mem-traces" aria-hidden="true" />
                    <span className="mem-chip" aria-hidden="true">{group.items.length * 8}MB</span>
                    <div className="mem-tag">
                      <h3>{group.title}</h3>
                      <span>
                        slot {i + 1} · {group.items.length} skills
                      </span>
                    </div>
                    <ul className="pills">
                      {group.items.map((item) => (
                        <li key={item} className="pill">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}
