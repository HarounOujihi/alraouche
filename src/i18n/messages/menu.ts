const fr = {
  title: "Le menu",
  subtitle: "Mezzés, man'ouché, grillades au charbon et douceurs : tout est préparé minute.",
  searchPlaceholder: "Houmous, shawarma, pizza…",
  noResults: "Aucun plat ne correspond à « {query} ».",
  filters: "Filtres",
  all: "Tout",
  dishes: "{count} plats",
  categories: "Catégories",
  product: {
    quantity: "Quantité",
    total: "Total",
    related: "Ça va très bien avec",
    extras: "Ajoutez un extra",
    inCategory: "Dans {category}",
    backToMenu: "Retour au menu",
    deliveryNote: "Livré chaud à Sousse · paiement à la livraison",
  },
  promotions: {
    title: "Les promos du moment",
    subtitle: "Des remises sur nos plats préférés, appliquées automatiquement au panier.",
    couponTitle: "Un code promo ?",
    couponText: "Saisissez-le au moment de commander : la remise s'applique sur vos plats.",
    empty: "Pas de promo en ce moment, revenez bientôt !",
  },
};

export type MenuMessages = typeof fr;

const en: MenuMessages = {
  title: "The menu",
  subtitle: "Mezze, man'oushe, charcoal grills and sweet treats: everything is cooked to order.",
  searchPlaceholder: "Hummus, shawarma, pizza…",
  noResults: "No dish matches “{query}”.",
  filters: "Filters",
  all: "All",
  dishes: "{count} dishes",
  categories: "Categories",
  product: {
    quantity: "Quantity",
    total: "Total",
    related: "Goes great with",
    extras: "Add an extra",
    inCategory: "In {category}",
    backToMenu: "Back to menu",
    deliveryNote: "Delivered hot in Sousse · cash on delivery",
  },
  promotions: {
    title: "Current deals",
    subtitle: "Discounts on our favourite dishes, applied automatically in your cart.",
    couponTitle: "Got a coupon code?",
    couponText: "Enter it at checkout: the discount applies to your dishes.",
    empty: "No deals right now, check back soon!",
  },
};

const ar: MenuMessages = {
  title: "القائمة",
  subtitle: "مازة، مناقيش، مشاوي على الفحم وحلويات: كل شيء يُحضَّر عند الطلب.",
  searchPlaceholder: "حمص، شاورما، بيتزا…",
  noResults: "لا يوجد طبق يطابق «{query}».",
  filters: "تصفية",
  all: "الكل",
  dishes: "{count} طبق",
  categories: "الأصناف",
  product: {
    quantity: "الكمية",
    total: "المجموع",
    related: "يُقدَّم بشكل رائع مع",
    extras: "أضف إضافة",
    inCategory: "في {category}",
    backToMenu: "العودة إلى القائمة",
    deliveryNote: "يصلك ساخنًا داخل سوسة · الدفع عند الاستلام",
  },
  promotions: {
    title: "عروض الآن",
    subtitle: "تخفيضات على أطباقنا المفضّلة، تُطبَّق تلقائيًا في السلة.",
    couponTitle: "لديك رمز تخفيض؟",
    couponText: "أدخله عند إتمام الطلب: يُطبَّق التخفيض على أطباقك.",
    empty: "لا توجد عروض حاليًا، عُد قريبًا!",
  },
};

export const menu = { fr, en, ar };
