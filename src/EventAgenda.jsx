import React from "react";
import { formatEventDate } from "./lib/site-presentation.js";
import RichText from "./RichText.jsx";
import MediaGallery from "./MediaGallery.jsx";
import { TileField } from "./EditorialGraphics.jsx";

function DateRail({ start, end }) {
  const sameMonth = start?.slice(0, 7) === end?.slice(0, 7);
  if (!sameMonth || !/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
    return <time dateTime={start}>{formatEventDate(start, end)}</time>;
  }
  const month = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(new Date(start + "T00:00:00Z"));
  const first = Number(start.slice(8));
  const last = Number(end.slice(8));
  return <time dateTime={start} aria-label={formatEventDate(start, end)}>
    <span>{first}{first !== last && <>{'\u2013'}{last}</>}</span>
    <span>{month}</span>
    <small>{start.slice(0, 4)}</small>
  </time>;
}

export default function EventAgenda({ title, schedule, dates, cover, originalCover, eventTitle }) {
  const activities = React.useRef(null);
  const [active, setActive] = React.useState(0);

  React.useEffect(() => {
    const items = [...activities.current.children];
    let frame = 0;
    const visible = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        update();
      } else {
        window.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });

    function update() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const line = window.innerHeight * .57;
        let index = 0;
        for (let i = 0; i < items.length; i++) {
          if (i >= schedule.length || items[i].getBoundingClientRect().top > line) break;
          index = i;
        }
        setActive(index);
      });
    }

    visible.observe(activities.current);
    return () => {
      visible.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(frame);
    };
  }, [schedule.length]);

  return <section id="event-schedule" className="event-block agenda-scene" aria-labelledby="event-schedule-title">
    <header className="agenda-scene-heading">
      <span className="eyebrow">ON THE FLOOR</span>
      <h2 id="event-schedule-title">{title}</h2>
    </header>
    <div className="agenda-scene-grid">
      <div className="agenda-date"><DateRail {...dates} /></div>
      <ol className="agenda-activities" ref={activities}>
        {schedule.map((segment, index) => <li className={index === active ? "agenda-activity is-current" : "agenda-activity"} key={index}>
          {segment.time && <span className="agenda-inline-time">{segment.time}</span>}
          <h3>{segment.title}</h3>
          {segment.description && <p><RichText text={segment.description} /></p>}
        </li>)}
        {cover && <li className="agenda-visual">
          <MediaGallery title={eventTitle} photos={[originalCover]} preview={cover} />
          <TileField />
        </li>}
      </ol>
      <div className="agenda-time" aria-hidden="true">{schedule[active]?.time}</div>
    </div>
  </section>;
}
