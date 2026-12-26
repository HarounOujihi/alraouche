const fr = {
  meta: {
    title: "Journal",
    description:
      "Recettes, traditions et coulisses de la cuisine libanaise : le journal d'Al Raouche, restaurant libanais à Sousse.",
  },
  eyebrow: "Le journal d'Al Raouche",
  title: "Histoires de table",
  subtitle: "Recettes, traditions et coulisses de la cuisine libanaise, racontées depuis notre cuisine à Sousse.",
  featured: "À la une",
  all: "Tous les articles",
  filterLabel: "Filtrer par catégorie",
  readingTime: "{minutes} min de lecture",
  empty: "Aucun article dans cette catégorie pour le moment.",
  post: {
    back: "Le journal",
    publishedOn: "Publié le {date}",
    share: "Partager",
    copied: "Lien copié",
    related: "Les plats de l'article",
    relatedText: "Envie de goûter ? Ces plats vous attendent au menu.",
    more: "D'autres histoires",
    ctaTitle: "La suite se passe à table",
    ctaText: "Commandez en quelques gestes, nous livrons partout à Sousse.",
  },
};

export type BlogMessages = typeof fr;

const en: BlogMessages = {
  meta: {
    title: "Journal",
    description:
      "Recipes, traditions and behind-the-scenes stories of Lebanese cooking: the journal of Al Raouche, Lebanese restaurant in Sousse.",
  },
  eyebrow: "The Al Raouche journal",
  title: "Stories from the table",
  subtitle: "Recipes, traditions and behind-the-scenes tales of Lebanese cooking, told from our kitchen in Sousse.",
  featured: "Featured",
  all: "All stories",
  filterLabel: "Filter by category",
  readingTime: "{minutes} min read",
  empty: "No stories in this category yet.",
  post: {
    back: "The journal",
    publishedOn: "Published on {date}",
    share: "Share",
    copied: "Link copied",
    related: "Dishes from this story",
    relatedText: "Feeling hungry? These dishes are waiting on the menu.",
    more: "More stories",
    ctaTitle: "The rest happens at the table",
    ctaText: "Order in a few taps, we deliver anywhere in Sousse.",
  },
};

const ar: BlogMessages = {
  meta: {
    title: "المدوّنة",
    description: "وصفات وتقاليد وحكايات من كواليس المطبخ اللبناني: مدوّنة مطعم الروشة اللبناني في سوسة.",
  },
  eyebrow: "مدوّنة الروشة",
  title: "حكايات المائدة",
  subtitle: "وصفات وتقاليد وأسرار من المطبخ اللبناني، نرويها لكم من مطبخنا في سوسة.",
  featured: "مختارات",
  all: "كل المقالات",
  filterLabel: "تصفية حسب الفئة",
  readingTime: "قراءة في {minutes} دقائق",
  empty: "لا توجد مقالات في هذه الفئة حاليًا.",
  post: {
    back: "المدوّنة",
    publishedOn: "نُشر في {date}",
    share: "مشاركة",
    copied: "تم نسخ الرابط",
    related: "أطباق من هذا المقال",
    relatedText: "هل اشتهيتم؟ هذه الأطباق بانتظاركم في القائمة.",
    more: "حكايات أخرى",
    ctaTitle: "وتكتمل الحكاية على المائدة",
    ctaText: "اطلبوا بنقرات قليلة، نوصّل إلى أيّ مكان في سوسة.",
  },
};

export const blog = { fr, en, ar };
