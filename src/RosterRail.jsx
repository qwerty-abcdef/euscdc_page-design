import React from "react";
import MediaGallery from "./MediaGallery.jsx";

export default function RosterRail({ title, people = [] }) {
  const track = React.useRef(null);
  const listId = React.useId();
  const members = people.filter(person => person.name?.trim());
  const [edges, setEdges] = React.useState({ first: true, last: true });

  React.useEffect(() => {
    const list = track.current;
    if (!list) return;
    function measure() {
      const first = list.scrollLeft <= 2;
      const last = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
      setEdges(previous => previous.first === first && previous.last === last ? previous : { first, last });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    list.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", measure);
    };
  }, [members.length]);

  function step(direction) {
    const list = track.current;
    const item = list.firstElementChild;
    if (!item) return;
    const stride = item.getBoundingClientRect().width + parseFloat(getComputedStyle(list).columnGap);
    const index = Math.round(list.scrollLeft / stride);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left: (index + direction) * stride, behavior: reducedMotion ? "instant" : "smooth" });
  }

  if (!members.length) return null;
  return <div className="roster">
    <div className="roster-tools">
      <span>{members.length} {members.length === 1 ? "member" : "members"}</span>
      {!(edges.first && edges.last) && <div className="roster-controls" role="group" aria-label={title}>
        <button type="button" aria-controls={listId} disabled={edges.first} onClick={() => step(-1)}>Previous</button>
        <button type="button" aria-controls={listId} disabled={edges.last} onClick={() => step(1)}>Next</button>
      </div>}
    </div>
    <ul ref={track} id={listId} className="roster-track" aria-label={title} tabIndex={0}
      onKeyDown={event => {
        if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
      }}>
      {members.map((person, index) => <li className={person.photo ? "roster-card" : "roster-card roster-type"} key={person.name + index}>
        {person.photo
          ? <img className="roster-portrait" loading="lazy" src={person.photo} alt={`Club portrait announcement for ${person.name}`}/>
          : <span className="roster-monogram" aria-hidden="true">{person.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("")}</span>}
        <div className="roster-byline">
          <h3>{person.name}</h3>
          {person.role && <p>{person.role}</p>}
          {person.institution && <p>{person.institution}</p>}
          {person.category && <p>{person.category}</p>}
          {person.photo && <MediaGallery title={person.name} photos={[{ src: person.photo, alt: person.name }]} triggerLabel="View full portrait"/>}
        </div>
      </li>)}
    </ul>
  </div>;
}
