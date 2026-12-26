import type { Currency, Establishment, Organization, WorkingHour } from "@/types/schema";

export const organization: Organization = {
  id: "org-al-raouche",
  reference: "ORG-AL-RAOUCHE",
  name: "Al Raouche",
  logo: "/brand/emblem.svg",
  active: true,
  phones: ["58046045"],
  emails: ["haroun@mahd.group"],
};

export const currency: Currency = {
  id: "cur-tnd",
  reference: "TND",
  designation: "Dinar tunisien",
  symbol: "د.ت",
  decimals: 3,
};

export const establishment: Establishment = {
  id: "al-raouche",
  idOrg: organization.id,
  reference: "ETB-AL-RAOUCHE",
  designation: "Al Raouche",
  idCurrency: currency.id,
  domain: "CATERING",
  logo: "/brand/emblem.svg",
  cover: "/images/categories/plats-grillades-libanaises.webp",
  slogan: "Spécialités libanaises & grillades",
  phone: "58046045",
  email: "haroun@mahd.group",
  website: null,
  slug: "al-raouche",
  primaryColor: "#3a2426",
  address: "Rue des Palmiers",
  city: "Sousse",
  zipCode: "4051",
  country: "TN",
  latitude: 35.8303791,
  longitude: 10.6046469,
  disableOutOfStockSale: false,
};

/** Placeholder opening hours — to confirm with the restaurant. */
const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"] as const;
export const workingHours: WorkingHour[] = days.map((dayOfWeek) => ({
  id: `wh-${dayOfWeek.toLowerCase()}`,
  idOrg: organization.id,
  idEtb: establishment.id,
  dayOfWeek,
  openTime: "11:00",
  closeTime: dayOfWeek === "FRIDAY" || dayOfWeek === "SATURDAY" ? "01:00" : "00:00",
  isClosed: false,
}));
