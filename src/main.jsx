import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes, useLocation, useParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { copy, pages, events, clubPanels, aboutImages, homePhotos } from "./demo-content.js";
import { eventCollection, eventDates, formatEventDate, eventState, sortEvents, currentPanel, eventCover, eventCoverPreview, imageSrc } from "./lib/site-presentation.js";
import Nationals from "./Nationals.jsx";
import PeopleShowcase from "./PeopleShowcase.jsx";
import RichText from "./RichText.jsx";
import MediaGallery from "./MediaGallery.jsx";
import Waves from "./Waves.tsx";
import { EditorialBackdrop, ScrollFlip, TileField } from "./EditorialGraphics.jsx";
import EventAgenda from "./EventAgenda.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";
import "./public-design.css";
import "./preview.css";

function BrandMark() {
  return <span className="brand-logo preview-mark" aria-hidden="true">D</span>;
}

function Header() {
  const { pathname } = useLocation();
  const detail = events.find(event => "/events/" + event.slug === pathname);
  const activePath = detail ? "/" + eventCollection(detail) : pathname;
  const extraPages = pages;
  const nav = [
    [copy.navigation.about, "/about"],
    ["Nationals", "/nationals"],
    [copy.navigation.events, "/events"],
    [copy.navigation.clubPanel, "/club-panel"],
  ];
  const [open, setOpen] = React.useState(false);
  const menuButton = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="header">
        <Link
          to="/"
          className="brand"
          aria-label="Debate Club home"
          onClick={() => setOpen(false)}
        >
          <BrandMark />
          <span>
            {copy.brand.name}
            <small>{copy.brand.subtitle}</small>
          </span>
        </Link>
        <button
          ref={menuButton}
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="public-navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="public-navigation"
          aria-label="Main navigation"
          className={open ? "nav open" : "nav"}
        >
          {nav.map(([name, path]) => (
            <Link onClick={() => setOpen(false)} key={path} to={path} className={activePath === path ? "active" : undefined} aria-current={activePath === path ? (detail ? "location" : "page") : undefined}>
              {name}
            </Link>
          ))}
          {extraPages.length > 0 && (
            <details className="nav-pages">
              <summary>More</summary>
              <div>
                {extraPages.map((page) => (
                  <Link
                    key={page.slug}
                    to={"/" + page.slug}
                    onClick={() => setOpen(false)}
                  >
                    {page.title}
                  </Link>
                ))}
              </div>
            </details>
          )}
          <Link
            className="nav-cta"
            to="/join"
            onClick={()=>setOpen(false)}
          >
            {copy.navigation.join || "Join the club"}
          </Link>
        </nav>
      </header>
    </>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <Link to="/" className="brand">
        <BrandMark />
        <span>{copy.brand.name}<small>{copy.brand.footerLine}</small></span>
      </Link>
      <p>{copy.footer.tagline}</p>
      <Link className="editorial-link" to="/about">About the club</Link>
      <span className="copyright">Design preview</span>
      <nav className="footer-links" aria-label="Footer">
        <Link to="/join">Membership</Link>
        <Link to="/nationals">Nationals</Link>
        <Link to="/events">Events</Link>
      </nav>
    </footer>
  );
}

function Shell({ eyebrow, title, children }) {
  return (
    <main id="main-content" tabIndex="-1" className="page-shell">
      <div className="page-heading">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
      </div>
      {children}
    </main>
  );
}

function Image({ src, alt = "" }) {
  return src ? (
    <img className="content-image" src={src} alt={alt} loading="lazy" />
  ) : null;
}

function EventCard({ event }) {
  const href = `/events/${event.slug}`;
  const coverSrc = imageSrc(eventCoverPreview(event));
  const dates = eventDates(event);
  return (
    <Link
      to={href}
      aria-label={`Read about ${event.title}`}
      className="event-card"
    >
      {coverSrc ? <img className="event-card-image" src={coverSrc} alt="" loading="lazy" /> : <div className="event-card-placeholder" aria-hidden="true"><span>Debate Club</span><strong>{event.title}</strong></div>}
      <div className="event-top">
        <span>{event.category || "CLUB EVENT"}</span>
        <time dateTime={dates.start}>{formatEventDate(dates.start, dates.end)}</time>
      </div>
      <span className="event-status">{eventState(event)}</span>
      <div className="event-bottom">
        <h3>{event.title}</h3>
        <p>
          <RichText text={event.description} />
        </p>
        <span className="event-read-more">
          View event
          <ArrowUpRight size={16} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

function AboutPage() {
  const about = copy.about;
  return (
    <Shell eyebrow={about.eyebrow} title={about.title}>
      <p className="page-lead">
        <RichText text={about.lead} />
      </p>
      <div className="about-spread">
        <MediaGallery photos={aboutImages} title="Sample activity gallery" collage />
        <div className="prose-block">
          <h2>{about.sectionHeading}</h2>
          {about.paragraphs.map((paragraph, index) => (
            <p key={index}>
              <RichText text={paragraph} />
            </p>
          ))}
          <Link className="under-link" to="/events">
            {about.linkLabel} <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
      {about.milestones?.length > 0 && <section className="about-milestones">
        <h2>Milestones</h2>
        <ol>{about.milestones.map(item => {
          const parts = item.split(/\s+[\u2013\u2014]\s+/);
          return <li key={item}>{parts.length > 1 ? <><strong>{parts[0]}</strong><span>{parts.slice(1).join(" — ")}</span></> : item}</li>;
        })}</ol>
      </section>}
      <Link className="button-primary" to="/join">Get involved</Link>
    </Shell>
  );
}

function PageContent({ page }) {
  return (
    <Shell eyebrow={page.eyebrow} title={page.title}>
      {page.sections.map((section, index) => {
        if (section.type === "lead")
          return (
            <p className="page-lead" key={index}>
              <RichText text={section.text} />
            </p>
          );
        if (section.type === "text")
          return (
            <div className="prose-block" key={index}>
              <h2>{section.heading}</h2>
              {section.paragraphs?.map((paragraph, i) => (
                <p key={i}>
                  <RichText text={paragraph} />
                </p>
              ))}
            </div>
          );
        if (section.type === "image")
          return <PageImage key={index} section={section} />;
        if (section.type === "gallery")
          return (
            <div className="gallery" key={index}>
              {section.photos?.map((photo, i) => (
                <Image
                  key={i}
                  src={typeof photo === "string" ? photo : photo.src}
                  alt={typeof photo === "string" ? "" : photo.alt}
                />
              ))}
            </div>
          );
        if (section.type === "link")
          return (
            <Link className="under-link" key={index} to={section.href}>
              {section.label} <ArrowUpRight size={16} />
            </Link>
          );
        if (section.type === "quote")
          return (
            <blockquote key={index}>
              <RichText text={section.text} />
            </blockquote>
          );
        return null;
      })}
    </Shell>
  );
}

function PageImage({ section }) {
  const width =
    Number(section.width) > 0
      ? Math.min(100, Math.max(10, Number(section.width)))
      : 100;
  const height =
    Number(section.height) > 0
      ? `${Math.min(1200, Number(section.height))}px`
      : "auto";
  const radius = Math.min(80, Math.max(0, Number(section.radius) || 0));
  const image = (
    <img
      className="content-image page-image"
      src={section.src}
      alt={section.alt || ""}
      loading="lazy"
      style={{
        width: `${width}%`,
        height,
        borderRadius: `${radius}px`,
        objectFit: section.fit === "contain" ? "contain" : "cover",
      }}
    />
  );
  const align = ["left", "right"].includes(section.align)
    ? section.align
    : "center";
  const imageColumn = (
    <div className={`page-image-column align-${align}`}>{image}</div>
  );
  if (section.layout === "text-image") {
    const text = (
      <div className="page-image-copy">
        <RichText text={section.text || ""} />
      </div>
    );
    return (
      <div
        className={`page-image-split side-${section.imageSide === "left" ? "left" : "right"}`}
      >
        {section.imageSide === "left" ? (
          <>
            {imageColumn}
            {text}
          </>
        ) : (
          <>
            {text}
            {imageColumn}
          </>
        )}
      </div>
    );
  }
  return <div className={`page-image-only align-${align}`}>{image}</div>;
}


function Home() {
  const { eyebrow, titleLine, titleHighlight, description } = copy.home.hero;
  const latest = sortEvents(events.filter(event => eventCollection(event) === "events")).slice(0, 3);
  const edition = sortEvents(events.filter(event => eventCollection(event) === "nationals"))[0];
  const editionCover = edition && imageSrc(eventCoverPreview(edition));
  const editionDates = edition && eventDates(edition);

  return (
    <main id="main-content" tabIndex="-1" className="home-page">
      <section className="home-hero home-frame" aria-labelledby="home-title">
        <div className="home-hero-panel">
          <p className="eyebrow">{eyebrow}</p>
          <h1 id="home-title">{titleLine} <span>{titleHighlight}</span></h1>
          <div className="home-actions">
            <Link className="button-primary" to="/join">
              Join the club <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link className="under-link" to="/events">
              Explore events <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <TileField />
        <figure className="home-hero-photos">
          <MediaGallery photos={homePhotos} title="Sample gallery" priority />
          <figcaption>
            <span>Sample gallery</span>
            <span>Club life</span>
          </figcaption>
        </figure>
      </section>

      <section className="home-intro home-frame" aria-labelledby="home-intro-title">
        <div>
          <p className="eyebrow">A student debate club</p>
          <h2 id="home-intro-title">{copy.about.sectionHeading}</h2>
        </div>
        <div className="home-intro-copy">
          <p>{description}</p>
          <Link className="under-link" to="/about">About the club <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>

      {edition && (
        <section className="home-feature" aria-labelledby="home-feature-title">
          <ScrollFlip />
          <div className="home-feature-inner home-frame">
            <div>
              <p className="eyebrow">Latest Nationals</p>
              <h2 id="home-feature-title">{edition.title}</h2>
              <time dateTime={editionDates.start}>{formatEventDate(editionDates.start, editionDates.end)}</time>
              <div className="home-actions">
                <Link className="button-primary" to={`/events/${edition.slug}`}>
                  Explore this edition <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <Link className="under-link" to="/nationals">All editions</Link>
              </div>
            </div>
            {editionCover && <img className="home-feature-image" src={editionCover} alt="" loading="lazy" />}
          </div>
        </section>
      )}

      {latest.length > 0 && (
        <section className="home-events home-frame" aria-labelledby="home-events-title">
          <div className="home-events-heading">
            <h2 id="home-events-title">Club events</h2>
            <Link className="under-link" to="/events">All events <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="event-grid">
            {latest.map(event => <EventCard key={event.id || event.slug} event={event} />)}
          </div>
        </section>
      )}

      <section className="home-invitation" aria-labelledby="home-invitation-title">
        <div className="home-invitation-inner home-frame">
          <div>
            <h2 id="home-invitation-title">Take part</h2>
            <p>Explore the sample membership page.</p>
          </div>
          <Link className="button-primary" to="/join">
            Membership and practice <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}

function EventList() {
  const [filter,setFilter]=React.useState('All');
  const [query,setQuery]=React.useState('');
  const clubEvents = sortEvents(events.filter(event => eventCollection(event) === "events"));
  const states = ["All", "Upcoming", "Completed", ...["In progress", "Date unconfirmed"].filter(state => clubEvents.some(event => eventState(event) === state))];
  const shown = clubEvents.filter(event =>
    (filter === "All" || eventState(event) === filter) &&
    (event.title + " " + event.description).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())
  );
  return <Shell eyebrow="Club archive" title="Events">
    <p className="page-lead">Browse sample meetings and competitions. <Link to="/nationals">Browse Nationals editions</Link>.</p>
    <div className="archive-toolbar">
      <div className="archive-filters" role="group" aria-label="Filter events">{states.map(label =>
        <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>
      )}</div>
      <label>Search events<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Event name or topic"/></label>
    </div>
    <p className="result-count" role="status">{shown.length} {shown.length === 1 ? "event" : "events"}</p>
    <ol className="event-index">{shown.map(event => {
      const cover = imageSrc(eventCoverPreview(event));
      const { start, end } = eventDates(event);
      return <li key={event.id || event.slug}><Link to={"/events/" + event.slug}>
        <time dateTime={start}>{formatEventDate(start, end)}</time>
        <div><h2>{event.title}</h2><p>{eventState(event)}</p></div>
        {cover && <img src={cover} alt="" loading="lazy"/>}
      </Link></li>;
    })}</ol>
    {!shown.length && <div className="empty-state"><h2>No matching events</h2><p>{filter === "Upcoming" ? "There are no upcoming events in the sample archive." : "Try another search or filter."}</p><button type="button" onClick={() => { setQuery(""); setFilter("All"); }}>Show all events</button></div>}
  </Shell>;
}

function EventSections({ tabs }) {
  const [active, setActive] = React.useState(tabs[0]?.[0]);
  const ids = tabs.map(([id]) => id).join(',');
  React.useEffect(() => {
    const sections = ids.split(",").map(id => document.getElementById("event-" + id)).filter(Boolean);
    let frame;
    function measure() {
      const current = sections.filter(section =>
        section.getBoundingClientRect().top <= parseFloat(getComputedStyle(section).scrollMarginTop || 0) + 22
      ).at(-1) || sections[0];
      if (current) setActive(current.id.slice(6));
    }
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ids]);
  return <nav className="event-sections" aria-label="Event sections">{tabs.map(([id,label]) => <a key={id} href={`#event-${id}`} onClick={() => setActive(id)} aria-current={active === id ? 'location' : undefined}>{label}</a>)}</nav>;
}


function EventDetail() {
  const { slug } = useParams();
  const event = events.find((item) => item.slug === slug);
  if (!event) return <NotFound />;
  const nationals = eventCollection(event) === "nationals";
  const story = {story:event.details,venue:event.venue,format:event.format};
  const dates = eventDates(event);
  const displayDate = formatEventDate(dates.start, dates.end);
  const schedule = event.segments || [];
  const photos = [...(event.photos || [])];
  const isPhotoCollage = photos.length > 2;
  const cover = eventCoverPreview(event);
  const tabs = [
    ["overview", "Overview"],
    ...(schedule.length ? [["schedule", "Schedule"]] : []),
    ...((event.results?.length || nationals) ? [["results", "Results"]] : []),
    ...(event.adjudicators?.length || event.eventPanel?.length
      ? [["people", "People"]]
      : []),
    ...(photos.length ? [["photos", "Photos"]] : []),
  ];
  return (
    <main id="main-content" tabIndex="-1" className="event-detail">
      <div className="event-detail-wrap">
        <Link className="event-back" to={nationals ? "/nationals" : "/events"}>
          {nationals ? "Back to Nationals" : "Back to events"}
        </Link>
        <header className="event-hero">
          <div className="event-hero-copy">
            <span className="eyebrow">
              {event.category || "CLUB EVENT"} | {displayDate}
            </span>
            <h1>{event.title}</h1>
            <span className="event-status">{eventState(event)}</span>
            <p>
              <RichText text={event.description} />
            </p>
          </div>
          {cover && !schedule.length && (
            <figure className="event-cover">
              <MediaGallery
                title={event.title}
                photos={[eventCover(event)]}
                preview={cover}
              />
            </figure>
          )}
        </header>
        <EventSections tabs={tabs} />
        <div className="event-layout">
          <div className="event-story">
            <section id="event-overview" className="event-block">
              <span className="eyebrow">THE EVENT</span>
              <h2>Overview</h2>
              <p><RichText text={story?.story || 'Explore the schedule, people and photographs from this event below.'}/></p>
            </section>
            {schedule.length > 0 && <EventAgenda
              key={event.id || event.slug}
              title={copy.eventDetail.segments || "Schedule"}
              schedule={schedule}
              dates={dates}
              cover={cover}
              originalCover={eventCover(event)}
              eventTitle={event.title}
            />}
            {(event.results?.length > 0 || nationals) && (
              <section id="event-results" className="event-block">
                <span className="eyebrow">THE OUTCOME</span>
                <h2>{copy.eventDetail.results}</h2>
                {!event.results?.length && <p>Sample results will appear here.</p>}
                <ul>
                  {(event.results || []).map((x, i) => (
                    <li key={i}>
                      {typeof x === "string" ? x : `${x.title}: ${x.value}`}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {(event.adjudicators?.length > 0 ||
              event.eventPanel?.length > 0) && (
              <div id="event-people" className="event-block">
                <span className="eyebrow">THE PEOPLE</span>
                {event.adjudicators?.length > 0 && (
                  <PeopleSection
                    title={copy.eventDetail.adjudicators}
                    people={event.adjudicators}
                  />
                )}{" "}
                {event.eventPanel?.length > 0 && (
                  <PeopleSection
                    title={copy.eventDetail.eventPanel}
                    people={event.eventPanel}
                  />
                )}
              </div>
            )}
            {photos.length > 0 && (
              <section id="event-photos" className="event-block photo-chapter">
                {isPhotoCollage && (
                  <Waves
                    lineColor="#d4b888"
                    accentColor="#f2c260"
                    spacing={19}
                    rotation={78}
                    speed={0.45}
                    opacity={0.38}
                    intro={false}
                  />
                )}
                <h2>{copy.eventDetail.photos}</h2>
                <MediaGallery photos={photos} title={event.title} collage={isPhotoCollage} />
              </section>
            )}
          </div>
          <aside className="event-facts">
            <span className="eyebrow">EVENT DETAILS</span>
            <dl>
              <div>
                <dt>Date</dt>
                <dd>{displayDate || "To be announced"}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{event.category || "Club event"}</dd>
              </div>
              {story?.venue && (
                <div>
                  <dt>Venue</dt>
                  <dd>{story.venue}</dd>
                </div>
              )}
              {story?.format && <div><dt>Format</dt><dd>{story.format}</dd></div>}
            </dl>
          </aside>
        </div>
      </div>
    </main>
  );
}

function PeopleSection({ title, people }) {
  return <section className="data-section people-section"><PeopleShowcase title={title} people={people} eyebrow="The panel"/></section>;
}

function ClubPanel() {
  const current = currentPanel(clubPanels);
  const ordered = current ? [current, ...clubPanels.filter(panel => panel !== current)] : clubPanels;
  return <main id="main-content" tabIndex="-1" className="panel-page">
    <div className="panel-wrap">
      <header className="committee-heading committee-heading-text">
        <div><span className="eyebrow">Club leadership</span><h1>Executive committee</h1><p>Browse a sample roster by term.</p></div>
      </header>
      {ordered.map(panel => <section id={"committee-" + panel.term} className="panel-section" key={panel.term}>
        <header className="committee-term-heading">
          <h2 className="committee-title">{panel.term}</h2>
          <div>
            <span className="eyebrow">{panel === current ? "Current committee" : "Former committee"}</span>
            {panel.startedAt && <p className="committee-dates">{formatEventDate(panel.startedAt)}{panel.endedAt ? " to " + formatEventDate(panel.endedAt) : panel === current ? " to present" : ""}</p>}
          </div>
        </header>
        {panel.cover && <figure className={"committee-cover cover-" + (panel.coverLayout || "full")}>
          <img src={panel.cover} alt={panel.coverAlt || panel.term + " group photograph"} loading="lazy"/>
        </figure>}
        <PeopleShowcase title={panel.term + " members"} people={panel.members} eyebrow={null}/>
      </section>)}
    </div>
  </main>;
}


function JoinPage() {
  return <Shell eyebrow="Membership" title="Join the club">
    <p className="page-lead">A sample introduction to the membership process.</p>
    <div className="join-layout">
      <section>
        <h2>How to get started</h2>
        <ol className="join-steps">
          <li><h3>Explore the club</h3><p>Read about the activities a debate club can offer.</p></li>
          <li><h3>Visit a practice session</h3><p>See how speakers prepare and deliver their arguments.</p></li>
          <li><h3>Try a debate</h3><p>Start with a short practice round.</p></li>
        </ol>
      </section>
      <aside className="join-contact">
        <h2>Explore the club</h2>
        <Link className="button-primary" to="/events">Browse events</Link>
        <Link to="/club-panel">Meet the committee</Link>
      </aside>
    </div>
  </Shell>;
}

function NotFound() {
  return <Shell eyebrow="404" title="Page not found"><p className="page-lead">This address may have changed, or the page may have been removed.</p><div className="hero-actions"><Link className="button-primary" to="/">Go to homepage</Link><Link className="under-link" to="/events">Browse events</Link></div></Shell>;
}


function PageScene({ children }) {
  const reduced = useReducedMotion();
  const present = useIsPresent();
  const distance = reduced ? 0 : 20;
  return <motion.div
    className="public-route"
    inert={!present}
    initial={{ opacity: 0, x: distance }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -distance / 2, transition: { duration: reduced ? 0 : .12 } }}
    transition={{ duration: reduced ? 0 : .32, ease: [.22, 1, .36, 1] }}
  >{children}</motion.div>;
}


function AppShell() {
  const location = useLocation();
  React.useLayoutEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); }
    catch { return; }
    const scrollToSection = () => {
      const section = document.getElementById(id);
      if (!section) return false;
      section.scrollIntoView({ block: "start", behavior: "instant" });
      return true;
    };
    if (scrollToSection()) return;
    const observer = new MutationObserver(() => {
      if (scrollToSection()) observer.disconnect();
    });
    observer.observe(document.getElementById("root"), { childList: true, subtree: true });
    const timeout = setTimeout(() => observer.disconnect(), 10000);
    return () => { observer.disconnect(); clearTimeout(timeout); };
  }, [location.pathname, location.hash]);
  const { pathname } = location;
  const design = ({
    "/": "home", "/about": "about", "/join": "join",
    "/events": "events", "/nationals": "nationals", "/club-panel": "committee",
  })[pathname] || (pathname.startsWith("/events/") ? "story" : "page");
  return (
    <div className={"public-site design-" + design}>
      <EditorialBackdrop />
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <PageScene key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/join" element={<JoinPage />} />
            <Route path="/events" element={<EventList />} />
            <Route path="/events/:slug" element={<EventDetail />} />
            <Route path="/nationals" element={<Nationals editions={events.filter(event => eventCollection(event) === "nationals")} />} />
            <Route path="/club-panel" element={<ClubPanel />} />
            {pages.map(page => <Route key={page.slug} path={`/${page.slug}`} element={<PageContent page={page} />} />)}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </PageScene>
      </AnimatePresence>
      <Footer />
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ErrorBoundary>
        <AppShell />
      </ErrorBoundary>
    </BrowserRouter>
  </React.StrictMode>,
);
