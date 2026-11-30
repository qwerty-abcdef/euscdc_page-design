// Fictional fixtures for previewing the layouts and interactions.
function artwork(alt, palette, width = 640, height = 480) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return { alt, width, height };
  const [background, foreground, accent] = palette;
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, background);
  gradient.addColorStop(1, foreground);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = accent;
  context.lineWidth = 1;
  for (let ring = 1; ring <= 13; ring++) {
    context.beginPath();
    context.ellipse(width * .6, height * .44, ring * width * .038, ring * height * .042, -.33, 0, Math.PI * 2);
    context.stroke();
  }
  return { src: canvas.toDataURL(), alt, width, height };
}

const bronze = ["#342019", "#916a4e", "#c3986c"];
const cream = ["#9d7559", "#dcc0a0", "#ead3ab"];
const olive = ["#413f36", "#797c66", "#bfc0a0"];
const landscape = artwork("Abstract bronze rings", bronze);
const study = artwork("Abstract cream rings", cream);
const gathering = artwork("Abstract olive rings", olive);
const poster = artwork("Abstract sample event poster", bronze, 480, 640);
const portrait = artwork("Abstract portrait placeholder", olive, 440, 560);

export const aboutImages = [gathering, study, landscape];
export const homePhotos = [landscape, study];

export const copy = {
  brand: { name: "Debate Club", subtitle: "Public site preview", footerLine: "Public site preview" },
  navigation: { about: "About", events: "Events", clubPanel: "Committee", join: "Join" },
  footer: { tagline: "A sample debate club website." },
  home: {
    hero: {
      eyebrow: "Debate Club",
      titleLine: "Find your",
      titleHighlight: "voice.",
      description: "Practice building an argument, hear different perspectives, and get comfortable speaking in front of a room.",
    },
  },
  about: {
    eyebrow: "About the club",
    title: "A place to debate",
    lead: "This sample page shows how an introduction, gallery, and club milestones fit together.",
    sectionHeading: "Make room for a good argument",
    paragraphs: [
      "Debate gives speakers a chance to test an idea, answer a challenge, and reconsider a position.",
      "Practice sessions can combine preparation, short speeches, and feedback from other speakers.",
    ],
    milestones: ["Term one — First practice session", "Term two — Sample showcase"],
    linkLabel: "Explore events",
  },
  eventDetail: {
    segments: "Schedule",
    results: "Results",
    adjudicators: "Adjudicators",
    eventPanel: "Organizers",
    photos: "Photos",
  },
};

const samplePeople = [
  { name: "Sample member A", role: "Chair", photo: portrait.src },
  { name: "Sample member B", role: "Secretary" },
  { name: "Sample member C", role: "Events lead", photo: poster.src },
  { name: "Sample member D", role: "Training lead" },
];

export const clubPanels = [
  { term: "Sample term A", isCurrent: true, cover: landscape.src, coverAlt: landscape.alt, members: samplePeople },
  { term: "Sample term B", cover: study.src, coverAlt: study.alt, members: [...samplePeople].reverse() },
];

export const events = [
  {
    slug: "sample-debate-day",
    title: "Sample Debate Day",
    category: "Workshop",
    date: "2030-04-12",
    endDate: "2030-04-13",
    status: "Upcoming",
    description: "A fictional workshop with a full agenda and sample image gallery.",
    details: "This sample event shows an overview, schedule, people, and gallery on one page.",
    format: "Practice rounds",
    venue: "Sample venue",
    cover: poster,
    segments: [
      { time: "09:00", title: "Welcome", description: "An introduction to the day and the practice format." },
      { time: "10:00", title: "Practice round", description: "Time for teams to prepare and present a short argument." },
      { time: "13:00", title: "Feedback", description: "A discussion of the arguments and delivery." },
      { time: "15:00", title: "Closing session", description: "A final recap and questions." },
    ],
    adjudicators: samplePeople.slice(0, 2),
    photos: [landscape, study, gathering],
  },
  {
    slug: "sample-practice-series",
    title: "Sample Practice Series",
    category: "Practice",
    date: "2030-03-08",
    status: "Completed",
    description: "A fictional listing demonstrating the compact event detail and cover.",
    cover: gathering,
  },
  {
    slug: "sample-nationals-a",
    collection: "nationals",
    title: "Sample Nationals A",
    category: "Tournament",
    date: "2030-02-16",
    status: "Completed",
    description: "A fictional tournament edition used in the featured layout.",
    cover: poster,
    results: ["Sample result"],
  },
  {
    slug: "sample-nationals-b",
    collection: "nationals",
    title: "Sample Nationals B",
    category: "Tournament",
    date: "2029-02-17",
    status: "Completed",
    description: "An earlier fictional tournament edition.",
    cover: study,
  },
];

export const pages = [
  {
    slug: "sample-resources",
    title: "Resources",
    eyebrow: "Sample page",
    sections: [
      { type: "lead", text: "A sample editorial page with a short introduction and supporting material." },
      {
        type: "image", layout: "text-image", imageSide: "right", src: study.src, alt: study.alt,
        text: "Use an image and a short explanation to introduce a resource.",
      },
      { type: "text", heading: "Practice material", paragraphs: ["Prepare a short argument and ask someone to give feedback."] },
      { type: "link", href: "/events", label: "Explore events" },
    ],
  },
];
