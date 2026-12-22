// Product data taken only from the approved Figma design (names, prices, images).
// No materials, sizes or descriptions are invented here.

export type Category = "rings" | "bracelet" | "earrings" | "necklace" | "jewelry-set";

export type ProductImage = {
  src: string;
  alt: string;
  /** CSS object-position, to keep the jewelry in frame */
  position?: string;
};

export type Product = {
  id: string;
  name: string;
  price: string;
  category: Category;
  images: ProductImage[];
};

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "rings", label: "RINGS" },
  { id: "bracelet", label: "BRACELET" },
  { id: "earrings", label: "EARINGS" },
  { id: "necklace", label: "NECKLACE" },
  { id: "jewelry-set", label: "JEWELRY SET" },
];

const P = "/images/products";
const C = "/images/campaigns";

export const PRODUCTS: Product[] = [
  {
    id: "luxury-ring-series",
    name: "Luxury ring series",
    price: "€224,10",
    category: "rings",
    images: [
      { src: `${P}/halo-twist-ring.jpg`, alt: "Rose gold twist ring with a round diamond halo", position: "50% 50%" },
      { src: `${P}/halo-twist-worn.jpg`, alt: "Hand wearing the rose gold twist ring with a diamond halo", position: "50% 50%" },
    ],
  },
  {
    id: "starring-eyes",
    name: "Starring eyes",
    price: "€254,10",
    category: "rings",
    images: [
      { src: `${P}/starring-eyes.jpg`, alt: "Rose gold solitaire ring with a round diamond" },
      { src: `${P}/starring-eyes-worn.jpg`, alt: "Hand on cream silk wearing the rose gold solitaire ring", position: "45% 30%" },
    ],
  },
  {
    id: "wildflower-rings",
    name: "Wildflower rings",
    price: "€254,10",
    category: "rings",
    images: [
      { src: `${P}/wildflower-rings.jpg`, alt: "Three stacked rose gold rings with a diamond halo and scattered stones" },
      { src: `${P}/wildflower-rings-worn.jpg`, alt: "Hand on white linen wearing the stacked rose gold rings", position: "55% 45%" },
    ],
  },
  {
    id: "blind-heritage",
    name: "Blind heritage",
    price: "€254,10",
    category: "rings",
    images: [
      { src: `${P}/blind-heritage.jpg`, alt: "Yellow gold ring with an oval diamond and pavé band" },
      { src: `${P}/blind-heritage-worn.jpg`, alt: "Hand resting at the collarbone wearing the oval diamond ring", position: "40% 60%" },
    ],
  },
  {
    id: "zatine-ring-series",
    name: "Zatine ring series",
    price: "€224,10",
    category: "rings",
    images: [{ src: `${P}/zatine-ring-series.jpg`, alt: "Rose gold ring with a cushion halo and pavé band" }],
  },
  {
    id: "silver-chic-series",
    name: "Silver chic series",
    price: "€224,10",
    category: "rings",
    images: [{ src: `${P}/silver-chic-series.jpg`, alt: "Pavé diamond signet ring on dark stones" }],
  },
  {
    id: "glorious-diamond-ring",
    name: "Glorious diamond ring",
    price: "€224,10",
    category: "rings",
    images: [{ src: `${P}/glorious-diamond-ring.jpg`, alt: "Emerald-cut diamond ring on dark silk" }],
  },
  {
    id: "zatine-earrings",
    name: "Zatine earings",
    price: "€224,10",
    category: "earrings",
    images: [{ src: `${P}/zatine-earrings.jpg`, alt: "Rose gold huggie earrings on blue silk" }],
  },
  {
    id: "vounde-earrings",
    name: "Vounde earings",
    price: "€ 275",
    category: "earrings",
    images: [{ src: `${P}/vounde-earrings.jpg`, alt: "Gold hoop earrings resting on white satin with pearls" }],
  },
  {
    id: "simplicity-earrings",
    name: "Simplicity earings",
    price: "€224,10",
    category: "earrings",
    images: [{ src: `${C}/simplicity-earrings.jpg`, alt: "Close-up of rose gold hoop earrings on an ear", position: "50% 60%" }],
  },
  {
    id: "leaf-necklace",
    name: "Leaf Necklace",
    price: "€ 300",
    category: "necklace",
    images: [{ src: `${C}/leaf-necklace.jpg`, alt: "Gold leaf pendant necklace worn over a white shirt", position: "50% 62%" }],
  },
  {
    id: "luxury-jewelry-set",
    name: "Luxury jewelry set",
    price: "€224,10",
    category: "jewelry-set",
    images: [{ src: `${P}/luxury-jewelry-set.jpg`, alt: "Matching rose gold set: twist halo ring, halo stud earrings and halo pendant necklace", position: "50% 55%" }],
  },
];

export const getProduct = (id: string) => PRODUCTS.find((p) => p.id === id)!;

export const productsIn = (c: Category) => PRODUCTS.filter((p) => p.category === c);

export const CONTACT_EMAIL = "hello@sansbrothers.com";

export const mailto = (button: string, body?: string) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Swarnadipa – ${button}`)}${
    body ? `&body=${encodeURIComponent(body)}` : ""
  }`;
