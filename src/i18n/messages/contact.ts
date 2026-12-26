const fr = {
  meta: {
    title: "Nous trouver",
    description:
      "Al Raouche, restaurant libanais à Sousse : adresse Rue des Palmiers, itinéraire, horaires d'ouverture et livraison à domicile avec paiement à la livraison.",
  },
  eyebrow: "Sousse · Tunisie",
  title: "Nous trouver",
  subtitle:
    "Passez nous voir pour un mezzé, un man'ouché tout chaud ou une grillade au charbon, ou faites-vous livrer partout à Sousse.",
  address: {
    title: "Adresse",
    directions: "Y aller avec",
  },
  phone: {
    title: "Téléphone",
    text: "Pour commander, poser une question ou préparer une grande tablée.",
    call: "Appeler le {phone}",
  },
  apps: {
    google: "Google Maps",
    waze: "Waze",
    apple: "Plans d'Apple",
  },
  delivery: {
    title: "Livraison",
    text: "Vos plats arrivent chauds, emballés avec soin, directement chez vous.",
    zone: "Livraison à Sousse",
    zoneText: "Nous livrons dans toute la ville de Sousse.",
    cash: "Paiement à la livraison",
    cashText: "Vous réglez en espèces à la réception de votre commande.",
    fee: "Frais de livraison",
    feeText: "Un tarif unique de {price} par commande.",
    cta: "Commander en ligne",
  },
};

export type ContactMessages = typeof fr;

const en: ContactMessages = {
  meta: {
    title: "Find us",
    description:
      "Al Raouche, Lebanese restaurant in Sousse: address on Rue des Palmiers, directions, opening hours and home delivery with cash on delivery.",
  },
  eyebrow: "Sousse · Tunisia",
  title: "Find us",
  subtitle:
    "Drop by for mezze, a hot man'oushe or a charcoal grill, or have it delivered anywhere in Sousse.",
  address: {
    title: "Address",
    directions: "Get there with",
  },
  phone: {
    title: "Phone",
    text: "To order, ask a question or plan a big table.",
    call: "Call {phone}",
  },
  apps: {
    google: "Google Maps",
    waze: "Waze",
    apple: "Apple Maps",
  },
  delivery: {
    title: "Delivery",
    text: "Your dishes arrive hot and carefully packed, right at your door.",
    zone: "Delivery in Sousse",
    zoneText: "We deliver across the city of Sousse.",
    cash: "Cash on delivery",
    cashText: "You pay in cash when your order arrives.",
    fee: "Delivery fee",
    feeText: "A flat fee of {price} per order.",
    cta: "Order online",
  },
};

const ar: ContactMessages = {
  meta: {
    title: "موقعنا",
    description:
      "مطعم الروشة اللبناني في سوسة: العنوان في نهج النخيل، الاتجاهات، أوقات العمل، والتوصيل إلى المنزل مع الدفع عند الاستلام.",
  },
  eyebrow: "سوسة · تونس",
  title: "موقعنا",
  subtitle: "زورونا لتذوّق المازة أو منقوشة ساخنة أو مشاوي على الفحم، أو اطلبوا التوصيل إلى أيّ مكان في سوسة.",
  address: {
    title: "العنوان",
    directions: "الوصول عبر",
  },
  phone: {
    title: "الهاتف",
    text: "للطلب، أو للاستفسار، أو لتحضير مائدة كبيرة.",
    call: "اتصل على {phone}",
  },
  apps: {
    google: "خرائط Google",
    waze: "Waze",
    apple: "خرائط Apple",
  },
  delivery: {
    title: "التوصيل",
    text: "تصلكم أطباقكم ساخنة ومغلّفة بعناية حتى باب منزلكم.",
    zone: "توصيل داخل سوسة",
    zoneText: "نوصّل إلى كامل مدينة سوسة.",
    cash: "الدفع عند الاستلام",
    cashText: "تدفعون نقدًا عند استلام طلبكم.",
    fee: "رسوم التوصيل",
    feeText: "سعر موحّد قدره {price} لكل طلب.",
    cta: "اطلب عبر الإنترنت",
  },
};

export const contact = { fr, en, ar };
