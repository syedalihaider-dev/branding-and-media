/**
 * Site navigation — single source of truth for the header, mega menu,
 * mobile menu and footer.
 *
 * Service categories are *groupings only*: they have no landing page of
 * their own. Each service gets a flat, top-level URL so the category can
 * be renamed or regrouped later without breaking links.
 * All three groups are live.
 */

/**
 * Dedicated preview photograph for one service — shown in the desktop mega
 * menu and the "related services" strip on service pages. One file per
 * service, never shared: the picture should say what the service is.
 * `position` is the CSS object-position that keeps the subject in frame
 * when the landscape file is cropped into a tall preview.
 */
export type ServiceImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  position?: string;
};
export type ServiceLink = {
  label: string;
  href: string;
  /** One line for the mega menu. */
  blurb: string;
  image: ServiceImage;
};

export type ServiceGroup = {
  id: "growth" | "media" | "editorial";
  /** Full category name (mega menu headline, footer, mobile menu). */
  label: string;
  /** Compact label for the desktop bar. */
  short: string;
  /** Category headline split for the editorial lockup: [grotesk, serif italic]. */
  lockup: [string, string];
  description: string;
  services: ServiceLink[];
};

/**
 * Service preview photography — /public/media/menu/<slug>.webp, one per service.
 * All CC0 / public domain (no attribution required), found via Openverse,
 * re-encoded to WebP (≤1280px, light shared desaturation). Sources:
 *
 *  web-design-and-development           rawpixel.com/image/5926265       — wireframe sketchbook
 *  search-engine-optimization           rawpixel.com/image/6112598       — search results on a phone
 *  social-media-marketing               wordpress.org/photos/photo/449640f51e — ring light + camera
 *  paid-advertising                     rawpixel.com/image/3285779       — digital billboards at night
 *  kindle-management-and-book-marketing stocksnap.io/photo/kindle-ebook-B2D5FD96B5 — Kindle in hand
 *  media-interviews-and-appearances     flickr.com/photos/125201706@N06/14543035276 — TV studio (NOAA, PD)
 *  media-publications                   stocksnap.io/photo/magazine-book-OBGUXZX9T8 — magazine feature
 *  online-reputation-management         stocksnap.io/photo/mobile-phone-MJBOYJ393J — phone at night
 *  featured-media-placements            rawpixel.com/image/6312984       — press photographers (LoC)
 *  media-copywriting                    stocksnap.io/photo/type-typewriter-5O5E77VOMX — "It starts with one word"
 *  book-writing-editing                 rawpixel.com/image/5961489       — marking up a manuscript
 *  blog-article-writing                 stocksnap.io/photo/laptop-mac-OR7D4PANCK — writer at a laptop
 *  ghostwriting                         stocksnap.io/photo/writing-paper-1XBAS04FMB — faceless hands, pen
 */
const menuImage = (slug: string, width: number, height: number, alt: string, position?: string): ServiceImage => ({
  src: `/media/menu/${slug}.webp`,
  width,
  height,
  alt,
  position,
});

export const serviceGroups: ServiceGroup[] = [
  {
    id: "growth",
    label: "Digital Growth & Marketing",
    short: "Digital Growth",
    lockup: ["Digital growth", "& marketing"],
    description: "Be found, be chosen, be talked about — growth built on data, not guesswork.",
    services: [
      {
        label: "Web Design & Development",
        href: "/web-design-and-development",
        blurb: "Websites designed around the people using them.",
        image: menuImage("web-design-and-development", 1024, 683, "A sketchbook of website wireframes — page grids, image blocks and navigation drawn in pen"),
      },
      {
        label: "Search Engine Optimization",
        href: "/search-engine-optimization",
        blurb: "Visibility for the searches that matter.",
        image: menuImage("search-engine-optimization", 1024, 683, "A page of search results on a phone screen, seen up close", "40% 50%"),
      },
      {
        label: "Social Media Marketing",
        href: "/social-media-marketing",
        blurb: "Content and communities worth following.",
        image: menuImage("social-media-marketing", 1280, 722, "A ring light and camera rigged on a tripod for a content shoot"),
      },
      {
        label: "Paid Advertising",
        href: "/paid-advertising",
        blurb: "Campaigns engineered for return, not reach alone.",
        image: menuImage("paid-advertising", 1024, 683, "Digital billboards glowing over a city street at night", "85% 50%"),
      },
      {
        label: "Kindle Management & Book Marketing",
        href: "/kindle-management-and-book-marketing",
        blurb: "Launch, rank and sell — for authors.",
        image: menuImage("kindle-management-and-book-marketing", 960, 636, "A Kindle e-reader held open at a page of a novel"),
      },
    ],
  },
  {
    id: "media",
    label: "Brand Development & Media Relations",
    short: "Brand & Media",
    lockup: ["Brand development", "& media relations"],
    description: "Airtime, column inches and a reputation that walks into the room before you do.",
    services: [
      {
        label: "Media Interviews & Appearances",
        href: "/media-interviews-and-appearances",
        blurb: "TV, podcasts and stages — prepared and placed.",
        image: menuImage("media-interviews-and-appearances", 1024, 768, "A camera operator filming a seated interview on a television studio set", "35% 50%"),
      },
      {
        label: "Media Publications",
        href: "/media-publications",
        blurb: "Your story in the publications your audience reads.",
        image: menuImage("media-publications", 960, 638, "An open magazine feature, its headline set across a full-bleed photograph"),
      },
      {
        label: "Online Reputation Management",
        href: "/online-reputation-management",
        blurb: "What people find when they search your name.",
        image: menuImage("online-reputation-management", 960, 778, "Hands holding up a phone in a night-lit street, its screen bright with an image", "38% 50%"),
      },
      {
        label: "Featured Media Placements",
        href: "/featured-media-placements",
        blurb: "Features that build authority, not just awareness.",
        image: menuImage("featured-media-placements", 695, 1024, "A pack of press photographers with cameras raised behind a police line"),
      },
    ],
  },
  {
    id: "editorial",
    label: "Editorial & Publishing Services",
    short: "Editorial",
    lockup: ["Editorial", "& publishing"],
    description: "Words that work as hard as the design around them — from a headline to a whole book.",
    services: [
      {
        label: "Media Copywriting",
        href: "/media-copywriting",
        blurb: "Copy for ads, press and every screen in between.",
        image: menuImage("media-copywriting", 960, 640, "A typewriter with a line typed on the page: “It starts with one word”", "72% 50%"),
      },
      {
        label: "Book Writing & Editing",
        href: "/book-writing-editing",
        blurb: "From first draft to finished manuscript.",
        image: menuImage("book-writing-editing", 1024, 681, "A hand marking up a printed manuscript with a pen"),
      },
      {
        label: "Blog & Article Writing",
        href: "/blog-article-writing",
        blurb: "Thought leadership, published consistently.",
        image: menuImage("blog-article-writing", 960, 640, "Overhead view of a writer at a laptop, notebook open beside it"),
      },
      {
        label: "Ghostwriting",
        href: "/ghostwriting",
        blurb: "Your voice, your name — our pen.",
        image: menuImage("ghostwriting", 960, 640, "An unseen writer’s hands, pen poised over a notebook, in black and white"),
      },
    ],
  },
];

export type NavItem =
  | { kind: "link"; label: string; href: string }
  | { kind: "group"; group: ServiceGroup };

/** Order of the primary navigation. */
export const primaryNav: NavItem[] = [
  { kind: "link", label: "Home", href: "/" },
  { kind: "link", label: "About Us", href: "/about-us" },
  ...serviceGroups.map((group) => ({ kind: "group" as const, group })),
  { kind: "link", label: "Contact Us", href: "/contact-us" },
];

export const pageLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Contact Us", href: "/contact-us" },
] as const;

/** Legal documents — linked from the footer's bottom row. */
export const legalLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
] as const;

/**
 * Service pages that exist. Until a page is built its links are not
 * prefetched (avoids background 404s); add the href here when it ships.
 */
export const liveGroups: ServiceGroup["id"][] = ["growth", "media", "editorial"];

const builtServicePages = new Set<string>(
  serviceGroups.filter((g) => liveGroups.includes(g.id)).flatMap((g) => g.services.map((s) => s.href)),
);

export const prefetchFor = (href: string) => (builtServicePages.has(href) ? undefined : false);
