import React from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { imageSrc } from "./lib/site-presentation.js";

function moveCollage(event) {
  if (event.pointerType === "touch" || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
  const gallery = event.currentTarget;
  const bounds = gallery.getBoundingClientRect();
  gallery.style.setProperty("--photo-x", (event.clientX - bounds.left) / bounds.width - .5);
  gallery.style.setProperty("--photo-y", (event.clientY - bounds.top) / bounds.height - .5);
}

export default function MediaGallery({
  photos = [], title = "Club gallery", triggerLabel, preview, collage = false, priority = false,
}) {
  const [selected, setSelected] = React.useState(null);
  const dialog = React.useRef(null);
  const items = photos.filter(photo => imageSrc(photo));
  const index = items.findIndex(photo => imageSrc(photo) === selected);
  const active = items[index];

  React.useEffect(() => {
    if (selected && index < 0) setSelected(null);
    const modal = dialog.current;
    if (!modal) return;
    if (index >= 0 && !modal.open) modal.showModal();
    if (index < 0 && modal.open) modal.close();
  }, [index, selected]);

  function move(step) {
    if (items.length > 1) setSelected(imageSrc(items[(index + step + items.length) % items.length]));
  }

  if (!items.length) return null;

  return <>
    {triggerLabel ? (
      <button className="poster-trigger" type="button" onClick={() => setSelected(imageSrc(items[0]))}>{triggerLabel}</button>
    ) : preview ? (
      <button className="cover-preview" type="button" onClick={() => setSelected(imageSrc(items[0]))} aria-label="View full cover image">
        <img src={imageSrc(preview)} alt={preview.alt || title} fetchPriority="high" />
        <span aria-hidden="true"><Maximize2 size={18} /></span>
      </button>
    ) : (
      <div
        className={collage ? "media-gallery photo-collage" : "media-gallery"}
        onPointerMove={collage ? moveCollage : undefined}
        onPointerLeave={collage ? event => {
          event.currentTarget.style.removeProperty("--photo-x");
          event.currentTarget.style.removeProperty("--photo-y");
        } : undefined}
      >
        {items.map((photo, i) => <figure key={imageSrc(photo) + "-" + i}>
          <button type="button" onClick={() => setSelected(imageSrc(photo))} aria-label={photo.alt || "View photograph " + (i + 1)}>
            <img
              src={imageSrc(photo)}
              alt={photo.alt || ""}
              loading={priority && i === 0 ? "eager" : "lazy"}
              fetchPriority={priority && i === 0 ? "high" : undefined}
              width={photo.width || 1200}
              height={photo.height || 900}
            />
            <span aria-hidden="true"><Maximize2 size={16} /></span>
          </button>
        </figure>)}
      </div>
    )}
    <dialog
      className="media-viewer"
      ref={dialog}
      onClose={() => setSelected(null)}
      onCancel={() => setSelected(null)}
      onClick={event => { if (event.target === event.currentTarget) setSelected(null); }}
      onKeyDown={event => {
        if (!["ArrowRight", "ArrowLeft"].includes(event.key)) return;
        event.preventDefault();
        move(event.key === "ArrowRight" ? 1 : -1);
      }}
      aria-label={title}
    >
      {active && <figure className="media-viewer-figure">
        <div className="media-viewer-stage">
          <img className="media-viewer-image" src={imageSrc(active)} alt={active.alt || title} />
          <button className="media-viewer-close" type="button" autoFocus onClick={() => setSelected(null)} aria-label="Close image">
            <X size={21} aria-hidden="true" />
          </button>
          {items.length > 1 && <>
            <span className="media-viewer-count" aria-live="polite">{index + 1} / {items.length}</span>
            <button className="media-viewer-arrow previous" type="button" onClick={() => move(-1)} aria-label="Previous image">
              <ChevronLeft size={21} aria-hidden="true" />
            </button>
            <button className="media-viewer-arrow next" type="button" onClick={() => move(1)} aria-label="Next image">
              <ChevronRight size={21} aria-hidden="true" />
            </button>
          </>}
        </div>
        <figcaption>{active.alt || title}</figcaption>
      </figure>}
    </dialog>
  </>;
}
