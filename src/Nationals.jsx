import React from "react";
import { Link } from "react-router-dom";
import { eventCoverPreview, eventDates, eventState, formatEventDate, imageSrc, sortEvents } from "./lib/site-presentation.js";
import RichText from "./RichText.jsx";
import { TileField } from "./EditorialGraphics.jsx";

export default function Nationals({ editions }) {
  const ordered = sortEvents(editions);
  const latest = ordered[0];
  const cover = latest && eventCoverPreview(latest);
  return <main id="main-content" tabIndex="-1" className="page-shell nationals-page">
    <header className="nationals-heading">
      <h1>Debate<br/>Nationals</h1>
      <p>Browse sample editions of a national debate tournament.</p>
    </header>
    {latest && <section className="nationals-feature" aria-label="Latest edition">
      {imageSrc(cover) && <Link to={`/events/${latest.slug}`} aria-label={latest.title}>
        <img src={imageSrc(cover)} alt={cover.alt || latest.title} fetchPriority="high"/>
      </Link>}
      <div>
        <span className="eyebrow">Latest edition · {eventState(latest)}</span>
        <h2><Link to={`/events/${latest.slug}`}>{latest.title}</Link></h2>
        <p><RichText text={latest.description}/></p>
        <Link className="under-link" to={`/events/${latest.slug}`}>Explore this edition</Link>
      </div>
    </section>}
    <TileField />
    <section className="edition-index">
      <h2>Edition index</h2>
      {ordered.length ? <ol>{ordered.map(event => {
        const { start, end } = eventDates(event);
        return <li key={event.id || event.slug}><Link to={`/events/${event.slug}`}>
          <span className="edition-year">{start?.slice(0, 4) || "TBA"}</span>
          <strong>{event.title}</strong>
          <span>{formatEventDate(start, end)}</span>
        </Link></li>;
      })}</ol> : <p>Nationals editions will appear here when announced.</p>}
    </section>
    <Link className="under-link" to="/events">Browse other club events</Link>
  </main>;
}
