import React from "react";
import MediaGallery from "./MediaGallery.jsx";
import RosterRail from "./RosterRail.jsx";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const shortScreenQuery = "(max-height: 520px)";

export default function PeopleShowcase({ title, people, eyebrow = "Meet the committee" }) {
  const members = people.filter(person => person.name?.trim());
  const rosterIdentity = JSON.stringify(members.map(person => [person.name, person.photo]));
  const runway = React.useRef(null);
  const viewport = React.useRef(null);
  const track = React.useRef(null);
  const progressBar = React.useRef(null);
  const [active, setActive] = React.useState(0);
  const [distance, setDistance] = React.useState(0);
  const [reducedMotion, setReducedMotion] = React.useState(() => window.matchMedia(reducedMotionQuery).matches);
  const [shortScreen, setShortScreen] = React.useState(() => window.matchMedia(shortScreenQuery).matches);
  const titleId = React.useId();
  const distanceRef = React.useRef(0);
  const stickyTop = React.useRef(16);

  React.useEffect(() => {
    const preference = window.matchMedia(reducedMotionQuery);
    const compactScreen = window.matchMedia(shortScreenQuery);
    const update = () => {
      setReducedMotion(preference.matches);
      setShortScreen(compactScreen.matches);
    };
    update();
    preference.addEventListener("change", update);
    compactScreen.addEventListener("change", update);
    return () => {
      preference.removeEventListener("change", update);
      compactScreen.removeEventListener("change", update);
    };
  }, []);

  const pinned = !reducedMotion && !shortScreen && members.length > 1;
  React.useLayoutEffect(() => {
    if (!pinned) return;
    const runwayElement = runway.current;
    const viewportElement = viewport.current;
    const trackElement = track.current;
    const progressElement = progressBar.current;
    const stage = runwayElement.firstElementChild;
    let frame;
    let position = 0;
    let target = 0;
    let previousTime = 0;
    let initialized = false;
    let collapsed, expanded, gap, visibleWidth;
    const cards = [...trackElement.children];
    function draw() {
      const index = Math.floor(position);
      const fraction = position - index;
      const blend = fraction * fraction * (3 - 2 * fraction);
      const widths = cards.map((card, i) => {
        const weight = i === index ? 1 - blend : i === index + 1 ? blend : 0;
        const width = collapsed + (expanded - collapsed) * weight;
        card.style.width = width + "px";
        card.style.flexBasis = width + "px";
        card.style.setProperty("--reveal", Math.max(0, (weight - .35) / .65));
        card.style.setProperty("--portrait-colour", weight);
        return width;
      });
      let left = 0;
      for (let i = 0; i < index; i++) left += widths[i] + gap;
      const centre = left + widths[index] / 2;
      const nextCentre = centre + widths[index] / 2 + gap + (widths[index + 1] || 0) / 2;
      const max = Math.max(0, widths.reduce((sum, width) => sum + width, 0) + gap * (cards.length - 1) - visibleWidth);
      const offset = Math.max(0, Math.min(max, centre + (nextCentre - centre) * blend - visibleWidth / 2));
      trackElement.style.transform = `translate3d(-${offset}px, 0, 0)`;
      progressElement.style.transform = `scaleX(${(position + 1) / members.length})`;
      setActive(Math.round(position));
    }
    function animate(time) {
      const elapsed = previousTime ? Math.min(64, time - previousTime) : 16;
      previousTime = time;
      position += (target - position) * (1 - Math.exp(-elapsed / 85));
      const settled = Math.abs(target - position) < .0005;
      if (settled) position = target;
      draw();
      frame = settled ? undefined : requestAnimationFrame(animate);
    }
    function update() {
      const travelled = stickyTop.current - runwayElement.getBoundingClientRect().top;
      target = Math.max(0, Math.min(1, travelled / distanceRef.current)) * (members.length - 1);
      if (!initialized) { position = target; initialized = true; }
      if (frame === undefined) {
        previousTime = 0;
        frame = requestAnimationFrame(animate);
      }
    }
    function measure() {
      // Each member gets a deliberate part of the normal document scroll.
      stickyTop.current = parseFloat(getComputedStyle(stage).top) || 16;
      const stableHeight = stage.offsetHeight + stickyTop.current + 16;
      distanceRef.current = (members.length - 1) * Math.max(300, Math.min(stableHeight * .625, 550));
      setDistance(distanceRef.current);
      const mobile = window.matchMedia("(max-width: 760px)").matches;
      collapsed = mobile ? 42 : 72;
      expanded = mobile ? window.innerWidth * .68 : Math.min(480, window.innerWidth * .58);
      gap = mobile ? 8 : 12;
      visibleWidth = viewportElement.clientWidth;
      trackElement.style.setProperty("--expanded-width", expanded + "px");
      update();
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewportElement);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, [pinned, members.length, rosterIdentity]);

  function select(index) {
    const next = Math.max(0, Math.min(members.length - 1, index));
    if (!pinned) return;
    const start = window.scrollY + runway.current.getBoundingClientRect().top - stickyTop.current;
    window.scrollTo({ top: start + distanceRef.current * next / (members.length - 1), behavior: "smooth" });
  }

  if (!members.length) return null;
  if (!pinned) return <div className="committee-manual">
    <h3>{title}</h3>
    <p className="committee-manual-hint">Swipe through the cards or use Previous and Next.</p>
    <RosterRail title={title} people={members}/>
  </div>;

  return <div ref={runway} className="committee-runway" style={{ "--scroll-distance": distance + "px" }}>
    <section className="committee-stage" aria-labelledby={titleId}>
      <header className="committee-stage-heading">
        <div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h3 id={titleId}>{title}</h3></div>
        <div className="committee-stage-actions">
          <p><span className="scroll-instruction">Scroll to explore</span> <span aria-live="polite">{active + 1} / {members.length}</span></p>
          <div className="roster-controls" role="group" aria-label={title + " navigation"}>
            <button type="button" disabled={active === 0} onClick={() => select(active - 1)}>Previous</button>
            <button type="button" disabled={active === members.length - 1} onClick={() => select(active + 1)}>Next</button>
          </div>
        </div>
      </header>
      <div className="committee-window" ref={viewport}>
        <ol className="committee-strip" ref={track}>
          {members.map((person, index) => <li className={"committee-slide" + (active === index ? " is-selected" : "") + (person.photo ? "" : " is-type")} key={person.name + index}>
            <button type="button" className="committee-select" aria-label={"Show " + person.name + (person.role ? ", " + person.role : "")} aria-pressed={active === index}
              onClick={() => select(index)} onFocus={() => { if (index !== active) select(index); }}>
              {person.photo
                ? <img src={person.photo} alt="" loading="lazy"/>
                : <span className="committee-letter" aria-hidden="true">{person.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("")}</span>}
              <span className="committee-collapsed-name" aria-hidden="true">{person.name}</span>
            </button>
            <div className="committee-person" inert={active !== index ? true : undefined}>
              <p>{person.role}</p><h4>{person.name}</h4>
              {person.institution && <p>{person.institution}</p>}
              {person.category && <p>{person.category}</p>}
              {person.photo && <MediaGallery title={person.name} photos={[{ src: person.photo, alt: person.name }]} triggerLabel="View full portrait"/>}
            </div>
          </li>)}
        </ol>
      </div>
      <div className="committee-progress" aria-hidden="true"><span ref={progressBar}/></div>
    </section>
  </div>;
}
