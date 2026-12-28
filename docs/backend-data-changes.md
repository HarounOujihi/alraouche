# Al Raouche: back-office data to add or fix

Everything the website shows that is missing or wrong in the Sawi database, so the site can read all of it from the gateway.

- **Tenant:** organization `org-al-raouche`, establishment `al-raouche`
- **Gateway:** `https://sawi-gateway.soldx.tn/graphql` (scope header `org-al-raouche:al-raouche`)
- **Compared on:** 26 December 2026, gateway data against the website's local content (`src/data/seed/*`, `src/data/raw/blog.json`)
- **Already correct on the gateway:** 13 categories, 101 articles (same ids, slugs and prices as the site), photos on S3, French names, the "Livraison" article at 8.000 TND.

Items marked **To confirm** need an answer from the restaurant before they are entered.

## Summary

| Section | What | Table | Rows | Priority |
|---|---|---|---|---|
| 1 | Phone, address, map position, logo, cover | `Establishment` | 1 | High (phone, address); position **to confirm** |
| 2 | Opening hours | `WorkingHour` | 7 | High, **to confirm** |
| 3 | English category names, category descriptions | `CategoryTranslation` | 39 | High |
| 4 | English dish names | `ArticleTranslation` (EN) | 92 | High |
| 5 | Arabic dish names: errors / duplicates / wording | `ArticleTranslation` (AR) | 6 / 13 / 52 | High / Medium / Optional |
| 6 | Dish descriptions (short + long, 3 languages) | `ArticleTranslation`, `Article` | 100 dishes | Medium, **review the ingredients** |
| 6 | Display order of dishes inside each category | `Article.sortIndex` | 100 | Medium |
| 7 | "Livraison" names in 3 languages | `ArticleTranslation` | 3 | Medium |
| 8 | Promotions | `Discount` | 10 | Medium |
| 9 | Tags (signature, spicy, vegetarian…) | `Tag`, `ArticleTag` | 5 + 49 | Medium |
| 10 | Coupon codes | `vouchers` | 3 | Low, **to confirm** |
| 11 | Blog | `BlogPostCategory`, `BlogPost`, `BlogPostRelatedArticles` | 6 + 12 + 45 | Low |

## 1. Establishment

Table `Establishment`, row `id = al-raouche`.

| Field | Now | Set to | Note |
|---|---|---|---|
| `phone` | 54443740 | `58046045` | **To confirm.** The menu, the logo and the brief say 58 046 045; the database has 54 443 740 |
| `address` | *(empty)* | `Rue des Palmiers` |  |
| `zipCode` | *(empty)* | `4051` |  |
| `city` | *(empty)* | `Sousse` |  |
| `country` | *(empty)* | `TN` | ISO code |
| `latitude` | *(empty)* | `35.8303791` | **To confirm.** Geocoded from "Rue des Palmiers, Sousse", which matched the 4039 (Sahloul) part of the street, not 4051. Take the real pin from Google Maps |
| `longitude` | *(empty)* | `10.6046469` | **To confirm**, same as latitude |
| `email` | haroun@mahd.group | *(restaurant's address)* | **To confirm.** Currently a developer address |
| `logo` | *(empty)* | `org-al-raouche/brand/emblem.png` | Upload `public/brand/emblem.png` (transparent PNG) to S3 under this path |
| `cover` | *(empty)* | `org-al-raouche/plats-grillades-libanaises.webp` | Already on S3 |
| `slug` | *(empty)* | `al-raouche` |  |
| `website` | *(empty)* | `https://alraouche.vercel.app` | Until the final domain exists |
| `primaryColor` | *(empty)* | `#3a2426` | Brand brown from the logo |

`slogan` ("Spécialités Libanaises & Grillades") and `idCurrency` (`TND`) are already correct.

## 2. Opening hours

Table `WorkingHour`: one row per day, `idOrg = org-al-raouche`, `idEtb = al-raouche`. The gateway has none.

> [!WARNING]
> **To confirm.** These are the placeholder hours the site shows today, not the restaurant's real hours. A `closeTime` earlier than `openTime` means the restaurant closes after midnight.

| dayOfWeek | openTime | closeTime | isClosed |
|---|---|---|---|
| `MONDAY` | 11:00 | 00:00 | false |
| `TUESDAY` | 11:00 | 00:00 | false |
| `WEDNESDAY` | 11:00 | 00:00 | false |
| `THURSDAY` | 11:00 | 00:00 | false |
| `FRIDAY` | 11:00 | 01:00 | false |
| `SATURDAY` | 11:00 | 01:00 | false |
| `SUNDAY` | 11:00 | 00:00 | false |

## 3. Categories

Table `CategoryTranslation` (one row per category and language, unique on `idCategory` + `language`). The English names are copies of the French ones today, and no category has a description.

### 3.1 Names

Changed cells are in **bold**. The English changes are needed; the Arabic ones are optional wording, like section 5.3.

| Ref | Slug | FR | EN | AR |
|---|---|---|---|---|
| CTG00001 | `les-entrees` | Les Entrées | **Starters** (now: Les Entrées) | المقبلات |
| CTG00002 | `man-ouche` | Man'ouché | **Man'oushe** (now: Man'ouché) | **مناقيش** (now: معجنات و مناقيش) |
| CTG00003 | `arayes` | Arayes | Arayes | عرايس |
| CTG00004 | `machaoui-sandwichs` | Machaoui Sandwichs | **Grilled Sandwiches (Mashawi)** (now: Machaoui Sandwichs) | **سندويشات مشاوي** (now: ساندويتش مشوي) |
| CTG00005 | `plats-grillades` | Plats Grillades | **Grill Platters** (now: Plats Grillades) | **أطباق المشاوي** (now: أطباق مشاوي) |
| CTG00006 | `sandwichs` | Sandwichs | **Sandwiches** (now: Sandwichs) | **سندويشات** (now: ساندويتش) |
| CTG00007 | `pizzas` | Pizzas | Pizzas | بيتزا |
| CTG00008 | `plats` | Plats | **Plates** (now: Plats) | أطباق |
| CTG00009 | `a-la-piece` | À la pièce | **By the Piece** (now: À la pièce) | **بالقطعة** (now: قطع معجنات) |
| CTG00010 | `extras-desserts` | Extras & Desserts | Extras & Desserts | **إضافات وحلويات** (now: الحلويات و الإضافات) |
| CTG00011 | `boissons-chaudes` | Boissons chaudes | **Hot Drinks** (now: Boissons chaudes) | مشروبات ساخنة |
| CTG00012 | `boissons-froides` | Boissons froides | **Cold Drinks** (now: Boissons froides) | مشروبات باردة |
| CTG00013 | `dose` | Dose | **Drink Add-ins** (now: Dose) | **إضافات المشروبات** (now: دوزة) |

### 3.2 Descriptions

Fields `shortDescription` and `description` of each translation. Also copy the French texts into `Category.shortDescription` / `Category.description`.

#### CTG00001 · Les Entrées

| | shortDescription | description |
|---|---|---|
| FR | Mezzés chauds et froids à partager | Houmous, taboulé, fattouche, kebbé et rkakat : nos mezzés libanais à partager pour bien commencer le repas. |
| EN | Hot and cold mezze to share | Hummus, tabbouleh, fattoush, kibbeh and rakakat: our Lebanese mezze, made for sharing at the start of your meal. |
| AR | مقبلات باردة وساخنة للمشاركة | حمص وتبولة وفتوش وكبة ورقاقات: مازة لبنانية للمشاركة في بداية الوجبة. |

#### CTG00002 · Man'ouché

| | shortDescription | description |
|---|---|---|
| FR | Galettes libanaises sorties du four | Pâte moelleuse cuite au four et garnie de zaatar, fromage, kafta ou piment : le goût des matins de Beyrouth. |
| EN | Lebanese flatbreads fresh from the oven | Soft dough baked in the oven and topped with zaatar, cheese, kafta or chili: the taste of a Beirut morning. |
| AR | مناقيش لبنانية طازجة من الفرن | عجينة طرية مخبوزة بالفرن ومغطّاة بالزعتر أو الجبنة أو الكفتة أو الفلفل الحار: طعم صباحات بيروت. |

#### CTG00003 · Arayes

| | shortDescription | description |
|---|---|---|
| FR | Pain libanais farci et grillé | Pain libanais farci de kafta ou de viande, grillé jusqu'à être croustillant dehors et juteux dedans. |
| EN | Stuffed and grilled Lebanese bread | Lebanese bread stuffed with kafta or meat, grilled until crisp outside and juicy inside. |
| AR | خبز لبناني محشو ومشوي | خبز لبناني محشو بالكفتة أو اللحمة، مشوي حتى يصبح مقرمشًا من الخارج وطريًا من الداخل. |

#### CTG00004 · Machaoui Sandwichs

| | shortDescription | description |
|---|---|---|
| FR | Grillades roulées dans du pain libanais | Kafta, shish taouk, viande ou foie grillés à la flamme, roulés dans un pain libanais chaud. |
| EN | Grills wrapped in Lebanese bread | Flame-grilled kafta, shish taouk, meat or liver, wrapped in warm Lebanese bread. |
| AR | مشاوي ملفوفة بالخبز اللبناني | كفتة وشيش طاووق ولحمة وسودا مشوية على اللهب، ملفوفة بخبز لبناني ساخن. |

#### CTG00005 · Plats Grillades

| | shortDescription | description |
|---|---|---|
| FR | Grillades libanaises et plateaux à partager | Brochettes, kafta, shish taouk et plateaux généreux avec leurs accompagnements libanais, à savourer seul ou en famille. |
| EN | Lebanese grills and sharing platters | Skewers, kafta, shish taouk and generous platters with Lebanese sides, to enjoy alone or with the whole family. |
| AR | مشاوي لبنانية وصواني للمشاركة | أسياخ وكفتة وشيش طاووق وصوانٍ سخية مع المرافقات اللبنانية، للاستمتاع بها وحدك أو مع العائلة. |

#### CTG00006 · Sandwichs

| | shortDescription | description |
|---|---|---|
| FR | Shawarma, falafel et classiques de rue | Les grands classiques de la street food libanaise : shawarma poulet ou viande, falafel et batata, roulés dans un pain libanais. |
| EN | Shawarma, falafel and street classics | The great classics of Lebanese street food: chicken or meat shawarma, falafel and fries, rolled in Lebanese bread. |
| AR | شاورما وفلافل وكلاسيكيات الشارع | كلاسيكيات أكل الشارع اللبناني: شاورما دجاج أو لحمة، فلافل وبطاطا، ملفوفة بخبز لبناني. |

#### CTG00007 · Pizzas

| | shortDescription | description |
|---|---|---|
| FR | Pizzas classiques et saveurs libanaises | Des pizzas généreuses, des grandes classiques aux créations shawarma et taouk, cuites jusqu'à être dorées. |
| EN | Classic pizzas with Lebanese flavors | Generous pizzas, from the timeless classics to shawarma and taouk creations, baked until golden. |
| AR | بيتزا كلاسيكية بنكهات لبنانية | بيتزا سخية، من الأنواع الكلاسيكية إلى إبداعات الشاورما والطاووق، مخبوزة حتى تصبح ذهبية. |

#### CTG00008 · Plats

| | shortDescription | description |
|---|---|---|
| FR | Assiettes complètes et accompagnements | Shawarma, falafel et foie servis en assiette, plat de mamie réconfortant et riz libanais pour accompagner le tout. |
| EN | Hearty plates and sides | Shawarma, falafel and liver served as plates, a comforting grandma's dish and Lebanese rice to go with it all. |
| AR | أطباق كاملة ومرافقات | شاورما وفلافل وسودا تُقدَّم في أطباق، وصحن ستّي الدافئ، وأرز لبناني يرافق كل شيء. |

#### CTG00009 · À la pièce

| | shortDescription | description |
|---|---|---|
| FR | Petites pièces à composer | Fromage, zaatar, lahmé b'ajine ou pizza : prenez une pièce ou composez une douzaine à votre goût. |
| EN | Small bites, your way | Cheese, zaatar, lahm bi ajeen or pizza: grab a single piece or build a dozen to your taste. |
| AR | قطع صغيرة على ذوقك | جبنة أو زعتر أو لحم بعجين أو بيتزا: خذ قطعة واحدة أو اختر دزينة على ذوقك. |

#### CTG00010 · Extras & Desserts

| | shortDescription | description |
|---|---|---|
| FR | Suppléments, viennoiseries et petits plus | Sauce à l'ail, fromages, portions supplémentaires et viennoiseries pour compléter votre repas. |
| EN | Add-ons, pastries and little extras | Garlic sauce, cheeses, extra portions and pastries to round off your meal. |
| AR | إضافات ومعجنات ولمسات صغيرة | صلصة الثوم والأجبان والحصص الإضافية والمعجنات لإكمال وجبتك. |

#### CTG00011 · Boissons chaudes

| | shortDescription | description |
|---|---|---|
| FR | Cafés, thés et douceurs chaudes | Express, café libanais à la cardamome, thés aux amandes ou aux pignons et chocolat chaud. |
| EN | Coffees, teas and warm treats | Espresso, Lebanese coffee with cardamom, almond or pine nut tea, and hot chocolate. |
| AR | قهوة وشاي ومشروبات دافئة | إسبريسو وقهوة لبنانية بالهيل وشاي باللوز أو بالصنوبر وشوكولاتة ساخنة. |

#### CTG00012 · Boissons froides

| | shortDescription | description |
|---|---|---|
| FR | Jus, citronnades et boissons fraîches | Jus de fruits, citronnade, mojito sans alcool, sodas et eaux pour se rafraîchir. |
| EN | Juices, lemonades and chilled drinks | Fruit juices, lemonade, alcohol-free mojito, sodas and water to cool you down. |
| AR | عصائر وليموناضة ومشروبات منعشة | عصائر فواكه وعصير ليمون وموهيتو بدون كحول ومشروبات غازية ومياه للانتعاش. |

#### CTG00013 · Dose

| | shortDescription | description |
|---|---|---|
| FR | Petits plus pour vos boissons | Amandes, pignons, sirop ou lait concentré Nestlé : de quoi personnaliser votre thé ou votre café. |
| EN | Little extras for your drinks | Almonds, pine nuts, syrup or Nestlé condensed milk to personalize your tea or coffee. |
| AR | لمسات إضافية لمشروباتك | لوز أو صنوبر أو سيروب أو حليب نستله المكثّف لتخصيص شايك أو قهوتك. |

## 4. English dish names

Table `ArticleTranslation`, rows with `language = EN`, field `designation`. 92 of them repeat the French name today. Dishes whose name is the same in English (e.g. Mojito, Cappuccino) are not listed.

| Ref | FR (unchanged) | EN to set |
|---|---|---|
| ART00002 | Hommos (Hummus) | Hummus |
| ART00003 | Hommos Viande | Hummus with Meat |
| ART00004 | Hommos Shawarma | Hummus with Shawarma |
| ART00005 | Frites de Pomme de Terre | French Fries |
| ART00007 | Rkakat Fromage | Cheese Rakakat |
| ART00008 | Rkakat Viande | Meat Rakakat |
| ART00009 | Feuilles de Vigne (Warak Enab) | Stuffed Vine Leaves (Warak Enab) |
| ART00010 | Tabbouleh (Taboulé libanais) | Tabbouleh |
| ART00011 | Fattouche | Fattoush |
| ART00012 | Salade Mechouia | Mechouia Salad |
| ART00013 | Kebbé Frit | Fried Kibbeh |
| ART00014 | Sauce à l'Ail | Garlic Sauce (Toum) |
| ART00015 | Soupe de lentilles | Lentil Soup |
| ART00016 | Man'ouché Zaatar | Zaatar Man'oushe |
| ART00017 | Man'ouché Fromage | Cheese Man'oushe |
| ART00019 | Man'ouché Piquante (Harra) | Spicy Man'oushe (Harra) |
| ART00020 | Man'ouché Harra avec Fromage | Spicy Man'oushe with Cheese |
| ART00021 | Man'ouché Kafté | Kafta Man'oushe |
| ART00022 | Man'ouché Mixte Fromage et thym | Cheese & Zaatar Man'oushe |
| ART00023 | Arayes Kafta | Kafta Arayes |
| ART00024 | Arayes Viande | Meat Arayes |
| ART00025 | Sandwich Shish Taouk | Shish Taouk Sandwich |
| ART00026 | Sandwich Viande Agneau | Lamb Sandwich |
| ART00027 | Sandwich Viande Boeuf | Beef Sandwich |
| ART00028 | Sandwich Kafta | Kafta Sandwich |
| ART00029 | Sandwich Foie (Souda) | Liver Sandwich (Souda) |
| ART00030 | Sandwich Raoucha | Raoucha Sandwich |
| ART00031 | Brochettes de Viande Agneau | Lamb Skewers |
| ART00032 | Brochettes de Viande Boeuf | Beef Skewers |
| ART00033 | Shish Taouk (Poulet Mariné) | Shish Taouk (Marinated Chicken) |
| ART00034 | Kafta Grillée | Grilled Kafta |
| ART00035 | Foie Grillé (200g) | Grilled Liver (200g) |
| ART00036 | Grillade Mixte (Mix Grill) | Mixed Grill |
| ART00037 | Plateau Familial / Spécial Roucha | Family Platter / Roucha Special |
| ART00038 | Plateau Royale (Grillades de Luxe) | Royal Platter (Deluxe Grill) |
| ART00039 | Sandwich Shawarma Viande | Meat Shawarma Sandwich |
| ART00040 | Sandwich Shawarma Poulet | Chicken Shawarma Sandwich |
| ART00041 | Sandwich Batata | Fries Sandwich (Batata) |
| ART00042 | Sandwich Falafel | Falafel Sandwich |
| ART00043 | Pizza Pepperoni | Pepperoni Pizza |
| ART00044 | Pizza Margherita | Margherita Pizza |
| ART00045 | Pizza 4 Fromages | 4 Cheese Pizza |
| ART00046 | Pizza Thon | Tuna Pizza |
| ART00047 | Pizza Poulet | Chicken Pizza |
| ART00048 | Pizza Végétarienne | Vegetarian Pizza |
| ART00049 | Pizza Taouk | Taouk Pizza |
| ART00050 | Pizza Shawarma Poulet | Chicken Shawarma Pizza |
| ART00051 | Plat Foie d'agneau (200g) | Lamb Liver Plate (200g) |
| ART00052 | Plat Shawarma Viande (200g) | Meat Shawarma Plate (200g) |
| ART00053 | Plat Shawarma Poulet (200g) | Chicken Shawarma Plate (200g) |
| ART00054 | Plat Shawarma Mix | Mixed Shawarma Plate |
| ART00055 | Plat Falafel | Falafel Plate |
| ART00056 | Riz Vermicelle | Vermicelli Rice |
| ART00057 | Riz aux légumes | Vegetable Rice |
| ART00058 | Plat de mamie | Grandma's Plate |
| ART00059 | Une pièce | Single Piece |
| ART00060 | 12 pièces à la demande | 12 Pieces of Your Choice |
| ART00062 | Pain au chocolat | Pain au Chocolat |
| ART00063 | Pain Supplémentaire | Extra Bread |
| ART00064 | Mozzarella Extra | Extra Mozzarella |
| ART00065 | Cheddar Extra | Extra Cheddar |
| ART00066 | Président Extra | Extra Président Cheese |
| ART00067 | Supplément Taouk | Extra Taouk |
| ART00068 | Supplément Shawarma | Extra Shawarma |
| ART00069 | Supplément Viande | Extra Meat |
| ART00070 | Portion de Frites | Side of Fries |
| ART00071 | Ail Extra | Extra Garlic Sauce |
| ART00072 | Pièce Falafel | Single Falafel |
| ART00073 | Pièce Kebbé | Single Kibbeh |
| ART00074 | Hommos | Hummus (Side) |
| ART00077 | Chocolat Chaud | Hot Chocolate |
| ART00078 | Thé Vert / Nature | Green / Plain Tea |
| ART00079 | Thé aux Amandes | Almond Tea |
| ART00080 | Thé aux Pignons | Pine Nut Tea |
| ART00081 | Thé Mix | Mixed Nut Tea |
| ART00083 | Express | Espresso |
| ART00084 | Double Express | Double Espresso |
| ART00085 | Lebanese Café | Lebanese Coffee |
| ART00086 | Citronnade Fraîche | Fresh Lemonade |
| ART00087 | Jus de Fraise | Strawberry Juice |
| ART00088 | Jus citron & fraise | Lemon & Strawberry Juice |
| ART00090 | Jus de saison | Seasonal Juice |
| ART00091 | Soda / Canette | Soda / Can |
| ART00092 | Boisson Energétique | Energy Drink |
| ART00093 | Bière Sans Alcool | Non-Alcoholic Beer |
| ART00094 | Eau Minérale Petite (0.5L) | Mineral Water Small (0.5L) |
| ART00095 | Eau Minérale Grandes (1.5L) | Mineral Water Large (1.5L) |
| ART00096 | Eau Gazeuse Petite | Sparkling Water (Small) |
| ART00097 | Eau Gazeuse Grande | Sparkling Water (Large) |
| ART00098 | Dose Sirop | Syrup Shot |
| ART00099 | Amandes | Almonds |
| ART00100 | Pignons | Pine Nuts |

## 5. Arabic dish names

Table `ArticleTranslation`, rows with `language = AR`, field `designation`. The current names come from the restaurant; only the first two groups are real problems.

### 5.1 Errors: fix

| Ref | Dish (FR) | Arabic now | Proposed Arabic | Why |
|---|---|---|---|---|
| ART00054 | Plat Shawarma Mix | طبق شاورما Mix | صحن شاورما مشكّل | Latin text in the Arabic name |
| ART00064 | Mozzarella Extra | Mozzarella | موزاريلا إضافية | Latin text in the Arabic name |
| ART00065 | Cheddar Extra | Cheddar | شيدر إضافي | Latin text in the Arabic name |
| ART00066 | Président Extra | Président | جبنة بريزيدون إضافية | Latin text in the Arabic name |
| ART00071 | Ail Extra | Extra ثوم | توم إضافي | Latin text in the Arabic name |
| ART00074 | Hommos | Extra حمص | حمص (إضافة) | Latin text in the Arabic name |

### 5.2 Duplicates: fix

Different dishes share one Arabic name, so a cart or an order shows the same line for two different products. The proposed names add the dish type.

| Ref | Dish (FR) | Arabic now | Proposed Arabic |
|---|---|---|---|
| ART00025 | Sandwich Shish Taouk | طاووق | سندويش شيش طاووق |
| ART00028 | Sandwich Kafta | كفتة | سندويش كفتة |
| ART00033 | Shish Taouk (Poulet Mariné) | طاووق | شيش طاووق |
| ART00034 | Kafta Grillée | كفتة | كفتة مشوية |
| ART00039 | Sandwich Shawarma Viande | شاورما لحمة | سندويش شاورما لحمة |
| ART00040 | Sandwich Shawarma Poulet | شاورما دجاج | سندويش شاورما دجاج |
| ART00042 | Sandwich Falafel | فلافل | سندويش فلافل |
| ART00049 | Pizza Taouk | طاووق | بيتزا طاووق |
| ART00050 | Pizza Shawarma Poulet | شاورما دجاج | بيتزا شاورما دجاج |
| ART00055 | Plat Falafel | فلافل | صحن فلافل |
| ART00067 | Supplément Taouk | طاووق | طاووق إضافي |
| ART00068 | Supplément Shawarma | شاورما دجاج | شاورما إضافية |
| ART00069 | Supplément Viande | شاورما لحمة | لحمة إضافية |

### 5.3 Wording: optional

Spelling, shadda, or a more complete name. Keep the restaurant's version where it is the house wording (e.g. طبلية, سودة, صحن ستي, and بندق, the usual Tunisian word for pine nuts in ART00080 and ART00100; صنوبر is the Levantine/standard word).

| Ref | Dish (FR) | Arabic now | Proposed Arabic |
|---|---|---|---|
| ART00080 | Thé aux Pignons | شاي بالبندق | شاي بالصنوبر |
| ART00100 | Pignons | بندق | صنوبر |
| ART00003 | Hommos Viande | حمص لحمة | حمص باللحمة |
| ART00004 | Hommos Shawarma | حمص شاورما | حمص بالشاورما |
| ART00006 | Batata Harra | بطاطا حرة | بطاطا حرّة |
| ART00014 | Sauce à l'Ail | ثوم | صلصة الثوم (توم) |
| ART00019 | Man'ouché Piquante (Harra) | منقوشة حرة | منقوشة حرّة |
| ART00020 | Man'ouché Harra avec Fromage | منقوشة حرة مع جبنة | منقوشة حرّة مع جبنة |
| ART00022 | Man'ouché Mixte Fromage et thym | منقوشة جبنة و زعتر | منقوشة مشكّلة جبنة وزعتر |
| ART00026 | Sandwich Viande Agneau | لحمة غنم | سندويش لحم غنم |
| ART00027 | Sandwich Viande Boeuf | لحمة بقر | سندويش لحم بقر |
| ART00029 | Sandwich Foie (Souda) | سودة | سندويش سودا |
| ART00030 | Sandwich Raoucha | سندويتش الروشة | سندويش الروشة |
| ART00031 | Brochettes de Viande Agneau | لحمة غنم مشوية | أسياخ لحم غنم |
| ART00032 | Brochettes de Viande Boeuf | لحمة بقر مشوية | أسياخ لحم بقر |
| ART00035 | Foie Grillé (200g) | سودة مشوية 200غ | سودا مشوية (200غ) |
| ART00036 | Grillade Mixte (Mix Grill) | مشاوي مشكلة | مشاوي مشكّلة |
| ART00037 | Plateau Familial / Spécial Roucha | طبلية الروشة 4 أشخاص | صينية العائلة / سبيشال الروشة |
| ART00038 | Plateau Royale (Grillades de Luxe) | طبلية ملكية | الصينية الملكية (مشاوي فاخرة) |
| ART00041 | Sandwich Batata | بطاطا | سندويش بطاطا |
| ART00043 | Pizza Pepperoni | بيبيروني | بيتزا بيبروني |
| ART00044 | Pizza Margherita | مارغريتا | بيتزا مارغريتا |
| ART00045 | Pizza 4 Fromages | أربعة أجبان | بيتزا 4 أجبان |
| ART00046 | Pizza Thon | تونا | بيتزا تونة |
| ART00047 | Pizza Poulet | دجاج | بيتزا دجاج |
| ART00048 | Pizza Végétarienne | خضروات | بيتزا نباتية |
| ART00051 | Plat Foie d'agneau (200g) | طبق سودة غنم 200غ | صحن سودا غنم (200غ) |
| ART00052 | Plat Shawarma Viande (200g) | طبق شاورما لحمة 200غ | صحن شاورما لحمة (200غ) |
| ART00053 | Plat Shawarma Poulet (200g) | طبق شاورما دجاج 200غ | صحن شاورما دجاج (200غ) |
| ART00056 | Riz Vermicelle | ارز شعيرية | أرز بالشعيرية |
| ART00057 | Riz aux légumes | ارز مع خضرة | أرز بالخضار |
| ART00058 | Plat de mamie | صحن ستي | صحن ستّي |
| ART00059 | Une pièce | قطعة | قطعة واحدة |
| ART00060 | 12 pièces à la demande | 12 معجنات مشكلة على الطلب | 12 قطعة حسب الطلب |
| ART00061 | Croissant | كرواسان | كرواسون |
| ART00062 | Pain au chocolat | كرواسان بالشكولاتة | بان أو شوكولا |
| ART00063 | Pain Supplémentaire | خبز | خبز إضافي |
| ART00070 | Portion de Frites | صحن بطاطا مقلية | حصة بطاطا مقلية |
| ART00076 | Café Crème | قهوة حليب | قهوة بالحليب (كافيه كريم) |
| ART00078 | Thé Vert / Nature | شاي أخضر / أحمر | شاي أخضر / سادة |
| ART00081 | Thé Mix | شاي ميكس | شاي مشكّل |
| ART00082 | Cappuccino | كابوتشينو | كابتشينو |
| ART00083 | Express | اكسبريس | إسبريسو |
| ART00084 | Double Express | دوبل اكسبراس | إسبريسو مزدوج |
| ART00086 | Citronnade Fraîche | ليموناضة | عصير ليمون طازج |
| ART00088 | Jus citron & fraise | عصير ليموناضة و فراولة | عصير ليمون وفراولة |
| ART00089 | Mojito | موخيتو | موهيتو |
| ART00091 | Soda / Canette | مشروب غازي | مشروب غازي / علبة |
| ART00094 | Eau Minérale Petite (0.5L) | مياه صغيرة | مياه معدنية صغيرة (0.5ل) |
| ART00095 | Eau Minérale Grandes (1.5L) | مياه كبيرة | مياه معدنية كبيرة (1.5ل) |
| ART00098 | Dose Sirop | دوزة شربات | جرعة سيروب |
| ART00101 | Nestlé | حليب مركز | نستله |

## 6. Dish descriptions, tags, promotions and order

For every dish below:

- **Texts** go into `ArticleTranslation` (`shortDescription`, `description`) for FR, EN and AR. Also copy the French texts into `Article.shortDescription` / `Article.description`, which are empty today.
- **sortIndex** is the position inside its category (`Article.sortIndex`, all 0 today).
- **Tags** and **Promo** refer to sections 9 and 8.

> [!IMPORTANT]
> The descriptions were written for the website demo. Have the restaurant check the ingredients (allergens, meat cuts, cheese) before publishing.

### CTG00001 · Les Entrées

#### ART00006 · Batata Harra

sortIndex `0` · tags `spicy`, `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Pommes de terre épicées | Cubes de pommes de terre dorés, sautés à l'ail, à la coriandre fraîche et au piment, avec un filet de citron. |
| EN | Spicy Lebanese potatoes | Golden potato cubes tossed with garlic, fresh coriander and chili, finished with a squeeze of lemon. |
| AR | بطاطا متبّلة على الطريقة اللبنانية | مكعبات بطاطا ذهبية مقلّبة مع الثوم والكزبرة الطازجة والفلفل الحار، مع رشّة ليمون. |

#### ART00011 · Fattouche

sortIndex `1` · tags `best-seller`, `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Salade printanière croquante | Laitue, tomate, concombre, radis et herbes fraîches, assaisonnés au sumac et à la mélasse de grenade, avec des éclats de pain grillé. |
| EN | Crisp spring salad | Lettuce, tomato, cucumber, radish and fresh herbs dressed with sumac and pomegranate molasses, topped with crunchy toasted bread. |
| AR | سلطة ربيعية مقرمشة | خس وبندورة وخيار وفجل وأعشاب طازجة متبّلة بالسماق ودبس الرمان، مع قطع الخبز المحمّص المقرمشة. |

#### ART00009 · Feuilles de Vigne (Warak Enab)

sortIndex `2` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | 6 pièces | Feuilles de vigne roulées à la main, farcies de riz, tomate et herbes, mijotées au citron et à l'huile d'olive. |
| EN | 6 pieces | Hand-rolled vine leaves filled with rice, tomato and herbs, gently simmered with lemon and olive oil. |
| AR | 6 قطع | ورق عنب ملفوف يدويًا ومحشو بالأرز والبندورة والأعشاب، مطهو على نار هادئة بالليمون وزيت الزيتون. |

#### ART00005 · Frites de Pomme de Terre

sortIndex `3` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Frites dorées et croustillantes | Des frites dorées à point, croustillantes dehors et fondantes dedans. Parfaites seules ou avec notre sauce à l'ail. |
| EN | Golden, crispy fries | Fries cooked until golden: crisp outside, fluffy inside. Perfect on their own or dipped in our garlic sauce. |
| AR | بطاطا مقلية ذهبية ومقرمشة | أصابع بطاطا مقلية حتى الاحمرار، مقرمشة من الخارج وطرية من الداخل. لذيذة وحدها أو مع صلصة الثوم. |

#### ART00002 · Hommos (Hummus)

sortIndex `4` · tags `best-seller`, `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Purée de pois chiches crémeuse | Pois chiches mixés avec tahini, citron et ail, servis avec un filet d'huile d'olive. Un classique libanais à partager avec du pain chaud. |
| EN | Creamy chickpea dip | Chickpeas blended with tahini, lemon and garlic, finished with a drizzle of olive oil. A Lebanese classic to share with warm bread. |
| AR | حمص بالطحينة كريمي | حمص مهروس مع الطحينة والليمون والثوم، يُقدَّم مع رشّة زيت زيتون. طبق لبناني كلاسيكي يُشارَك مع الخبز الساخن. |

#### ART00004 · Hommos Shawarma

sortIndex `5` · tags `signature` · promo -10 %

| | shortDescription | description |
|---|---|---|
| FR | Houmous garni de shawarma | Notre houmous crémeux surmonté de shawarma chaud, fraîchement tranché. Gourmand, généreux et parfait à partager. |
| EN | Hummus topped with shawarma | Our creamy hummus crowned with warm, freshly sliced shawarma. Hearty, generous and made for sharing. |
| AR | حمص مع شاورما ساخنة | حمصنا الكريمي مغطّى بشرائح الشاورما الساخنة المقطّعة طازجة. طبق غني وسخي ومثالي للمشاركة. |

#### ART00003 · Hommos Viande

sortIndex `6` · tags `sharing`

| | shortDescription | description |
|---|---|---|
| FR | Houmous à la viande sautée | Houmous onctueux garni de morceaux de viande tendres, sautés et parfumés aux épices libanaises. |
| EN | Hummus topped with sautéed meat | Silky hummus topped with tender pieces of sautéed meat, seasoned with Lebanese spices. |
| AR | حمص مع لحمة مقلّبة | حمص ناعم مغطّى بقطع لحم طرية مقلّبة ومتبّلة بالبهارات اللبنانية. |

#### ART00013 · Kebbé Frit

sortIndex `7`

| | shortDescription | description |
|---|---|---|
| FR | 4 pièces | Coques de boulgour et de viande hachée, farcies de viande épicée et d'oignons, frites jusqu'à être dorées et croustillantes. |
| EN | 4 pieces | Bulgur and minced meat shells stuffed with spiced meat and onions, fried until golden and crisp. |
| AR | 4 قطع | أقراص كبة من البرغل واللحم المفروم، محشوة باللحم المتبّل والبصل ومقلية حتى تصبح ذهبية ومقرمشة. |

#### ART00007 · Rkakat Fromage

sortIndex `8` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Rouleaux au fromage – 4 pièces | Fines feuilles de pâte roulées autour d'un fromage fondant, frites jusqu'à devenir dorées et croustillantes. |
| EN | Cheese rolls – 4 pieces | Thin pastry rolled around melty cheese and fried until golden and crisp. |
| AR | لفائف بالجبنة – 4 قطع | رقائق عجين رفيعة ملفوفة حول جبنة ذائبة ومقلية حتى تصبح ذهبية ومقرمشة. |

#### ART00008 · Rkakat Viande

sortIndex `9`

| | shortDescription | description |
|---|---|---|
| FR | Rouleaux à la viande – 4 pièces | Fines feuilles de pâte roulées autour d'une farce de viande épicée, frites jusqu'à devenir dorées et croustillantes. |
| EN | Meat rolls – 4 pieces | Thin pastry rolled around a spiced meat filling and fried until golden and crisp. |
| AR | لفائف باللحمة – 4 قطع | رقائق عجين رفيعة ملفوفة حول حشوة لحم متبّلة ومقلية حتى تصبح ذهبية ومقرمشة. |

#### ART00012 · Salade Mechouia

sortIndex `10` · tags `spicy`, `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Poivrons et tomates grillés | La salade tunisienne de poivrons et tomates grillés, écrasés avec ail et huile d'olive. Fumée, relevée et pleine de caractère. |
| EN | Grilled pepper & tomato salad | Tunisia's beloved salad of grilled peppers and tomatoes, crushed with garlic and olive oil. Smoky, punchy and full of character. |
| AR | فلفل وطماطم مشوية | السلطة التونسية الشهيرة من الفلفل والطماطم المشوية، مهروسة مع الثوم وزيت الزيتون. مدخّنة وحارّة ومليئة بالنكهة. |

#### ART00014 · Sauce à l'Ail

sortIndex `11` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Toum libanais onctueux | Notre toum, une sauce à l'ail blanche et aérienne, intense et crémeuse. L'accompagnement idéal des grillades, du shawarma et des frites. |
| EN | Fluffy Lebanese garlic sauce | Our toum: a light, white garlic sauce, bold and creamy. The perfect partner for grills, shawarma and fries. |
| AR | توم لبناني كريمي | ثومنا الأبيض الخفيف، قوي النكهة وكريمي القوام. الرفيق المثالي للمشاوي والشاورما والبطاطا. |

#### ART00015 · Soupe de lentilles

sortIndex `12` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Velouté de lentilles réconfortant | Lentilles corail mijotées avec oignon et cumin, servies avec un quartier de citron. Simple, chaude et réconfortante. |
| EN | Comforting lentil soup | Red lentils slowly simmered with onion and cumin, served with a wedge of lemon. Simple, warm and comforting. |
| AR | شوربة عدس دافئة | عدس أحمر مطهو ببطء مع البصل والكمون، يُقدَّم مع شريحة ليمون. بسيطة ودافئة ومريحة. |

#### ART00010 · Tabbouleh (Taboulé libanais)

sortIndex `13` · tags `best-seller`, `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Taboulé libanais | Persil finement ciselé, tomate, oignon et un peu de boulgour, relevés au citron et à l'huile d'olive. Frais et éclatant, à la libanaise. |
| EN | Lebanese parsley salad | Finely chopped parsley, tomato, onion and a little bulgur, brightened with lemon and olive oil. Fresh and vibrant, the Lebanese way. |
| AR | تبولة لبنانية | بقدونس مفروم ناعمًا مع البندورة والبصل وقليل من البرغل، متبّل بالليمون وزيت الزيتون. منعشة ومشرقة على الطريقة اللبنانية. |

### CTG00002 · Man'ouché

#### ART00018 · Lahm Bi Ajeen

sortIndex `0`

| | shortDescription | description |
|---|---|---|
| FR | Pizza libanaise à la viande | Pâte fine garnie de viande hachée, tomate, oignon et épices, cuite au four jusqu'à ce que les bords soient dorés. |
| EN | Lebanese meat flatbread | Thin dough topped with minced meat, tomato, onion and spices, baked until the edges turn golden. |
| AR | معجنات لبنانية باللحمة | عجينة رقيقة مغطّاة باللحم المفروم والبندورة والبصل والبهارات، مخبوزة حتى تحمرّ أطرافها. |

#### ART00017 · Man'ouché Fromage

sortIndex `1` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Galette au fromage fondant | Pâte moelleuse cuite au four, recouverte d'un fromage qui file à chaque bouchée. |
| EN | Flatbread with melted cheese | Soft, freshly baked dough topped with cheese that stretches with every bite. |
| AR | منقوشة بالجبنة الذائبة | عجينة طرية مخبوزة طازجة ومغطّاة بجبنة ذائبة تمتدّ مع كل قضمة. |

#### ART00020 · Man'ouché Harra avec Fromage

sortIndex `2` · tags `spicy`, `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Piquante et fromage fondant | Notre man'ouché pimentée, garnie d'une préparation au piment relevée et de fromage fondant. Le duo épicé et gourmand. |
| EN | Spicy and cheesy | Our spicy man'oushe, topped with a fiery pepper spread and melted cheese. Heat meets indulgence. |
| AR | حارّة مع جبنة ذائبة | منقوشتنا الحارّة مغطّاة بخلطة الفلفل الحار والجبنة الذائبة. مزيج لاذع وشهي. |

#### ART00021 · Man'ouché Kafté

sortIndex `3`

| | shortDescription | description |
|---|---|---|
| FR | Galette garnie de kafta | Pâte cuite au four garnie de kafta, viande hachée aux oignons et au persil, parfumée aux épices libanaises. |
| EN | Flatbread topped with kafta | Oven-baked dough topped with kafta: minced meat with onion and parsley, seasoned with Lebanese spices. |
| AR | منقوشة مع كفتة | عجينة مخبوزة بالفرن مغطّاة بالكفتة، لحم مفروم مع البصل والبقدونس ومتبّل بالبهارات اللبنانية. |

#### ART00022 · Man'ouché Mixte Fromage et thym

sortIndex `4` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Zaatar et fromage réunis | Le meilleur des deux mondes : zaatar à l'huile d'olive et fromage fondant sur une même galette dorée. |
| EN | Zaatar and cheese together | The best of both: zaatar with olive oil and melted cheese on one golden flatbread. |
| AR | زعتر وجبنة معًا | أفضل ما في الاثنين: زعتر بزيت الزيتون وجبنة ذائبة على منقوشة ذهبية واحدة. |

#### ART00019 · Man'ouché Piquante (Harra)

sortIndex `5` · tags `spicy`, `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Galette relevée au piment | Pâte fine nappée d'une garniture au piment et aux épices, cuite au four. Pour les amateurs de sensations fortes. |
| EN | Flatbread with a chili kick | Thin dough spread with a chili and spice topping, then oven-baked. For those who like it hot. |
| AR | منقوشة بنكهة حارّة | عجينة رقيقة مدهونة بخلطة الفلفل الحار والبهارات ومخبوزة بالفرن. لعشّاق النكهات القوية. |

#### ART00016 · Man'ouché Zaatar

sortIndex `6` · tags `signature`, `vegetarian` · promo -20 %

| | shortDescription | description |
|---|---|---|
| FR | Thym & huile d'olive | La grande classique du petit-déjeuner libanais : zaatar, sésame et huile d'olive sur une pâte chaude aux bords croustillants. |
| EN | Zaatar & olive oil | The classic Lebanese breakfast: zaatar, sesame and olive oil on warm, crisp-edged dough. |
| AR | زعتر وزيت زيتون | فطور لبنان الكلاسيكي: زعتر وسمسم وزيت زيتون على عجينة ساخنة ومقرمشة الأطراف. |

### CTG00003 · Arayes

#### ART00023 · Arayes Kafta

sortIndex `0` · tags `signature` · promo -2.5 TND

| | shortDescription | description |
|---|---|---|
| FR | Pain grillé farci de kafta | Pain libanais farci de kafta aux herbes et aux épices, grillé jusqu'à être croustillant dehors et juteux dedans. |
| EN | Grilled pita stuffed with kafta | Lebanese bread stuffed with herby, spiced kafta and grilled until crisp outside and juicy inside. |
| AR | خبز مشوي محشو بالكفتة | خبز لبناني محشو بالكفتة المتبّلة بالأعشاب والبهارات، مشوي حتى يصبح مقرمشًا من الخارج وطريًا من الداخل. |

#### ART00024 · Arayes Viande

sortIndex `1`

| | shortDescription | description |
|---|---|---|
| FR | Pain grillé farci de viande | Pain libanais garni de viande hachée assaisonnée, doré au grill pour un croustillant irrésistible. |
| EN | Grilled pita stuffed with meat | Lebanese bread filled with seasoned minced meat and grilled to an irresistible crunch. |
| AR | خبز مشوي محشو باللحمة | خبز لبناني محشو باللحم المفروم المتبّل، مشوي حتى يصبح مقرمشًا لا يُقاوَم. |

### CTG00004 · Machaoui Sandwichs

#### ART00029 · Sandwich Foie (Souda)

sortIndex `0`

| | shortDescription | description |
|---|---|---|
| FR | Foie grillé en pain libanais | Foie grillé à la flamme et relevé d'épices, roulé dans un pain libanais chaud. |
| EN | Grilled liver in Lebanese bread | Flame-grilled, spiced liver wrapped in warm Lebanese bread. |
| AR | سودا مشوية بالخبز اللبناني | سودا (كبدة) مشوية على اللهب ومتبّلة، ملفوفة بخبز لبناني ساخن. |

#### ART00028 · Sandwich Kafta

sortIndex `1`

| | shortDescription | description |
|---|---|---|
| FR | Kafta grillée en pain libanais | Une brochette de kafta grillée, juteuse et parfumée, enroulée dans un pain libanais chaud. |
| EN | Grilled kafta in Lebanese bread | A juicy, fragrant grilled kafta skewer wrapped in warm Lebanese bread. |
| AR | كفتة مشوية بالخبز اللبناني | سيخ كفتة مشوي، طري وعطر، ملفوف بخبز لبناني ساخن. |

#### ART00030 · Sandwich Raoucha

sortIndex `2` · tags `signature`, `spicy` · promo -20 %

| | shortDescription | description |
|---|---|---|
| FR | Kafta / oignon / tomate & piment grillés | Le sandwich signature de la maison : kafta, oignon, tomate et piment, tous grillés, réunis dans un pain libanais chaud. |
| EN | Kafta / onion / grilled tomato & chili | Our house signature: kafta, onion, tomato and chili, all grilled and tucked into warm Lebanese bread. |
| AR | كفتة / بصل / بندورة وفلفل حار مشوي | سندويش البيت المميّز: كفتة وبصل وبندورة وفلفل حار، كلها مشوية في خبز لبناني ساخن. |

#### ART00025 · Sandwich Shish Taouk

sortIndex `3`

| | shortDescription | description |
|---|---|---|
| FR | Poulet mariné grillé | Dés de poulet marinés au citron, à l'ail et aux épices, grillés puis roulés dans un pain libanais. |
| EN | Grilled marinated chicken | Chicken cubes marinated in lemon, garlic and spices, grilled and rolled in Lebanese bread. |
| AR | دجاج متبّل مشوي | مكعبات دجاج متبّلة بالليمون والثوم والبهارات، مشوية وملفوفة بخبز لبناني. |

#### ART00026 · Sandwich Viande Agneau

sortIndex `4`

| | shortDescription | description |
|---|---|---|
| FR | Agneau grillé en pain libanais | Morceaux d'agneau tendres grillés à la flamme, enroulés dans un pain libanais chaud. |
| EN | Grilled lamb in Lebanese bread | Tender pieces of flame-grilled lamb wrapped in warm Lebanese bread. |
| AR | لحم غنم مشوي بالخبز اللبناني | قطع لحم غنم طرية مشوية على اللهب، ملفوفة بخبز لبناني ساخن. |

#### ART00027 · Sandwich Viande Boeuf

sortIndex `5`

| | shortDescription | description |
|---|---|---|
| FR | Bœuf grillé en pain libanais | Morceaux de bœuf grillés, juteux et assaisonnés, enroulés dans un pain libanais chaud. |
| EN | Grilled beef in Lebanese bread | Juicy, seasoned pieces of grilled beef wrapped in warm Lebanese bread. |
| AR | لحم بقر مشوي بالخبز اللبناني | قطع لحم بقر مشوية طرية ومتبّلة، ملفوفة بخبز لبناني ساخن. |

### CTG00005 · Plats Grillades

#### ART00031 · Brochettes de Viande Agneau

sortIndex `0`

| | shortDescription | description |
|---|---|---|
| FR | Brochettes d'agneau grillées | Brochettes d'agneau tendres et parfumées, grillées à la flamme et servies en assiette. |
| EN | Flame-grilled lamb skewers | Tender, fragrant lamb skewers, flame-grilled and served as a plate. |
| AR | أسياخ غنم مشوية على اللهب | أسياخ لحم غنم طرية وعطرة، مشوية على اللهب وتُقدَّم في طبق. |

#### ART00032 · Brochettes de Viande Boeuf

sortIndex `1`

| | shortDescription | description |
|---|---|---|
| FR | Brochettes de bœuf grillées | Morceaux de bœuf assaisonnés, grillés en brochettes, juteux et pleins de saveur. |
| EN | Grilled beef skewers | Seasoned beef pieces grilled on skewers, juicy and full of flavor. |
| AR | أسياخ بقر مشوية | قطع لحم بقر متبّلة ومشوية على الأسياخ، طرية ومليئة بالنكهة. |

#### ART00035 · Foie Grillé (200g)

sortIndex `2`

| | shortDescription | description |
|---|---|---|
| FR | Foie grillé à la flamme | 200 g de foie grillé, tendre et assaisonné : une spécialité appréciée des amateurs de grillades. |
| EN | Flame-grilled liver | 200 g of tender, seasoned grilled liver, a favorite of true grill lovers. |
| AR | سودا مشوية على اللهب | 200 غ من السودا المشوية الطرية والمتبّلة، طبق مفضّل لعشّاق المشاوي. |

#### ART00036 · Grillade Mixte (Mix Grill)

sortIndex `3` · tags `signature`, `sharing` · promo -7 TND

| | shortDescription | description |
|---|---|---|
| FR | 2 kafta / 2 taouk / 1 viande / hommos / frites de pomme de terre / sauce à l'ail / salade / pain épicé / riz | Un assortiment généreux de nos grillades accompagné de tous les classiques libanais. Idéal pour découvrir la maison. |
| EN | 2 kafta / 2 taouk / 1 meat / hummus / fries / garlic sauce / salad / spiced bread / rice | A generous assortment of our grills with all the Lebanese classics on the side. The ideal way to discover our kitchen. |
| AR | 2 كفتة / 2 طاووق / 1 لحمة / حمص / بطاطا مقلية / صلصة الثوم / سلطة / خبز متبّل / أرز | تشكيلة سخية من مشاوينا مع كل المرافقات اللبنانية الكلاسيكية. الطريقة المثالية لاكتشاف مطبخنا. |

#### ART00034 · Kafta Grillée

sortIndex `4`

| | shortDescription | description |
|---|---|---|
| FR | Kafta grillée aux herbes | Brochettes de viande hachée aux oignons, persil et épices, grillées jusqu'à être dorées et juteuses. |
| EN | Herby grilled kafta | Skewers of minced meat with onion, parsley and spices, grilled until browned and juicy. |
| AR | كفتة مشوية بالأعشاب | أسياخ لحم مفروم مع البصل والبقدونس والبهارات، مشوية حتى تحمرّ وتبقى طرية. |

#### ART00037 · Plateau Familial / Spécial Roucha

sortIndex `5` · tags `signature`, `sharing` · promo -15 %

| | shortDescription | description |
|---|---|---|
| FR | 3 taouk / 3 kafta / 2 viandes (1 boeuf / 1 agneau) / un plat de hommos / salade / frites / tabbouleh ou fattouche / riz / 2 pains épicés / sauce à l'ail | Le grand plateau à partager en famille ou entre amis : grillades variées et tous les accompagnements libanais sur une même table. |
| EN | 3 taouk / 3 kafta / 2 meats (1 beef / 1 lamb) / hummus plate / salad / fries / tabbouleh or fattoush / rice / 2 spiced breads / garlic sauce | The big platter for family or friends: a variety of grills and all the Lebanese sides, together on one table. |
| AR | 3 طاووق / 3 كفتة / 2 لحمة (1 بقر / 1 غنم) / صحن حمص / سلطة / بطاطا مقلية / تبولة أو فتوش / أرز / 2 خبز متبّل / صلصة الثوم | الصينية الكبيرة للعائلة أو الأصدقاء: مشاوي متنوعة وكل المرافقات اللبنانية على طاولة واحدة. |

#### ART00038 · Plateau Royale (Grillades de Luxe)

sortIndex `6` · tags `signature`, `sharing`

| | shortDescription | description |
|---|---|---|
| FR | 4 taouk / 4 kafta / 2 viandes (1 boeuf / 1 agneau) / 2 foies / 1 hommos / 2 salades / frites / pommes de terre épicées / tabbouleh / fattouche / 2 riz / 4 pains épicés / 1 sauce à l'ail | Notre plateau le plus généreux : un festin royal de grillades et d'accompagnements pour les grandes tablées. |
| EN | 4 taouk / 4 kafta / 2 meats (1 beef / 1 lamb) / 2 livers / 1 hummus / 2 salads / fries / spicy potatoes / tabbouleh / fattoush / 2 rice / 4 spiced breads / 1 garlic sauce | Our most generous platter: a royal feast of grills and sides for big gatherings. |
| AR | 4 طاووق / 4 كفتة / 2 لحمة (1 بقر / 1 غنم) / 2 سودا / 1 حمص / 2 سلطة / بطاطا مقلية / بطاطا حرّة / تبولة / فتوش / 2 أرز / 4 خبز متبّل / 1 صلصة الثوم | أسخى صوانينا: وليمة ملكية من المشاوي والمرافقات للجمعات الكبيرة. |

#### ART00033 · Shish Taouk (Poulet Mariné)

sortIndex `7` · tags `best-seller`

| | shortDescription | description |
|---|---|---|
| FR | Poulet mariné | Brochettes de poulet marinées au citron, à l'ail et aux épices, grillées jusqu'à être tendres et légèrement dorées. |
| EN | Marinated chicken | Chicken skewers marinated in lemon, garlic and spices, grilled until tender and lightly charred. |
| AR | دجاج متبّل | أسياخ دجاج متبّلة بالليمون والثوم والبهارات، مشوية حتى تصبح طرية ومحمّرة قليلًا. |

### CTG00006 · Sandwichs

#### ART00041 · Sandwich Batata

sortIndex `0` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Frites en pain libanais | Des frites dorées roulées dans un pain libanais : simple et irrésistible. |
| EN | Fries in Lebanese bread | Golden fries rolled in Lebanese bread: simple and irresistible. |
| AR | بطاطا مقلية بالخبز اللبناني | بطاطا مقلية ذهبية ملفوفة بخبز لبناني، بسيطة ولا تُقاوَم. |

#### ART00042 · Sandwich Falafel

sortIndex `1` · tags `best-seller`, `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Falafels croustillants en pain libanais | Falafels dorés, croustillants dehors et moelleux dedans, roulés dans un pain libanais avec sauce tahini. |
| EN | Crispy falafel in Lebanese bread | Golden falafel, crisp outside and soft inside, rolled in Lebanese bread with tahini sauce. |
| AR | فلافل مقرمشة بالخبز اللبناني | أقراص فلافل ذهبية، مقرمشة من الخارج وطرية من الداخل، ملفوفة بخبز لبناني مع صلصة الطحينة. |

#### ART00040 · Sandwich Shawarma Poulet

sortIndex `2` · tags `best-seller`

| | shortDescription | description |
|---|---|---|
| FR | Shawarma de poulet à l'ail | Fines tranches de poulet mariné, rôti à la broche, roulées dans un pain libanais avec notre sauce à l'ail. |
| EN | Chicken shawarma with garlic sauce | Thin slices of marinated, spit-roasted chicken rolled in Lebanese bread with our garlic sauce. |
| AR | شاورما دجاج مع التوم | شرائح رقيقة من الدجاج المتبّل المشوي على السيخ، ملفوفة بخبز لبناني مع صلصة الثوم. |

#### ART00039 · Sandwich Shawarma Viande

sortIndex `3`

| | shortDescription | description |
|---|---|---|
| FR | Shawarma de viande épicée | Viande marinée rôtie à la broche, finement tranchée et roulée dans un pain libanais avec sauce tahini. |
| EN | Spiced meat shawarma | Marinated meat roasted on the spit, thinly sliced and rolled in Lebanese bread with tahini sauce. |
| AR | شاورما لحمة متبّلة | لحم متبّل مشوي على السيخ، مقطّع شرائح رقيقة وملفوف بخبز لبناني مع صلصة الطحينة. |

### CTG00007 · Pizzas

#### ART00045 · Pizza 4 Fromages

sortIndex `0` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Quatre fromages fondants | Une base généreuse recouverte de quatre fromages qui fondent ensemble au four. Pour les vrais amateurs de fromage. |
| EN | Four melting cheeses | A generous base topped with four cheeses melting together in the oven. For true cheese lovers. |
| AR | أربعة أنواع من الجبن الذائب | عجينة سخية مغطّاة بأربعة أنواع من الجبن تذوب معًا في الفرن. لعشّاق الجبن الحقيقيين. |

#### ART00044 · Pizza Margherita

sortIndex `1` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Tomate, mozzarella, simplicité | La classique intemporelle : sauce tomate, mozzarella fondante et une touche d'origan. |
| EN | Tomato, mozzarella, simplicity | The timeless classic: tomato sauce, melted mozzarella and a touch of oregano. |
| AR | طماطم وموزاريلا ببساطة | الكلاسيكية الخالدة: صلصة الطماطم والموزاريلا الذائبة ولمسة من الأوريغانو. |

#### ART00043 · Pizza Pepperoni

sortIndex `2`

| | shortDescription | description |
|---|---|---|
| FR | Pepperoni et mozzarella fondante | Sauce tomate, mozzarella et tranches de pepperoni légèrement relevées, cuites jusqu'à ce que les bords croustillent. |
| EN | Pepperoni and melted mozzarella | Tomato sauce, mozzarella and slices of lightly spicy pepperoni, baked until crisp at the edges. |
| AR | بيبروني مع موزاريلا ذائبة | صلصة طماطم وموزاريلا وشرائح بيبروني حارّة قليلًا، مخبوزة حتى تصبح مقرمشة الأطراف. |

#### ART00047 · Pizza Poulet

sortIndex `3`

| | shortDescription | description |
|---|---|---|
| FR | Poulet tendre et fromage fondant | Sauce tomate, mozzarella et morceaux de poulet assaisonnés, pour une pizza généreuse et savoureuse. |
| EN | Tender chicken and melted cheese | Tomato sauce, mozzarella and seasoned chicken pieces for a generous, flavorful pizza. |
| AR | دجاج طري وجبنة ذائبة | صلصة طماطم وموزاريلا وقطع دجاج متبّلة، لبيتزا سخية ولذيذة. |

#### ART00050 · Pizza Shawarma Poulet

sortIndex `4` · promo -4 TND

| | shortDescription | description |
|---|---|---|
| FR | Le shawarma version pizza | La rencontre de l'Orient et de l'Italie : shawarma de poulet, fromage fondant et une touche de sauce à l'ail. |
| EN | Shawarma, pizza style | Where the Levant meets Italy: chicken shawarma, melted cheese and a touch of garlic sauce. |
| AR | الشاورما على طريقة البيتزا | لقاء المشرق بإيطاليا: شاورما دجاج وجبنة ذائبة ولمسة من صلصة الثوم. |

#### ART00049 · Pizza Taouk

sortIndex `5`

| | shortDescription | description |
|---|---|---|
| FR | Shish taouk sur pâte dorée | Morceaux de shish taouk marinés au citron et à l'ail, sur une pizza au fromage fondant. |
| EN | Shish taouk on golden crust | Shish taouk pieces marinated in lemon and garlic on a pizza with melted cheese. |
| AR | شيش طاووق على عجينة ذهبية | قطع شيش طاووق متبّلة بالليمون والثوم على بيتزا بالجبنة الذائبة. |

#### ART00046 · Pizza Thon

sortIndex `6`

| | shortDescription | description |
|---|---|---|
| FR | Thon, tomate et fromage | Sauce tomate, thon et mozzarella fondante : une pizza simple et savoureuse qui plaît à tous. |
| EN | Tuna, tomato and cheese | Tomato sauce, tuna and melted mozzarella: a simple, tasty pizza everyone loves. |
| AR | تونة وطماطم وجبنة | صلصة طماطم وتونة وموزاريلا ذائبة، بيتزا بسيطة ولذيذة يحبّها الجميع. |

#### ART00048 · Pizza Végétarienne

sortIndex `7` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Légumes colorés, fromage fondant | Une pizza garnie de légumes frais et colorés, sur sauce tomate et mozzarella. |
| EN | Colorful veggies, melted cheese | A pizza topped with fresh, colorful vegetables over tomato sauce and mozzarella. |
| AR | خضار ملوّنة وجبنة ذائبة | بيتزا مغطّاة بالخضار الطازجة الملوّنة فوق صلصة الطماطم والموزاريلا. |

### CTG00008 · Plats

#### ART00058 · Plat de mamie

sortIndex `0` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Sahn Seté (lentilles et riz à la libanaise) | Le plat réconfortant des grands-mères libanaises : lentilles et riz mijotés ensemble, servis avec des oignons dorés. |
| EN | Sahn Sete (Lebanese lentils & rice) | The comforting dish of Lebanese grandmothers: lentils and rice simmered together, topped with golden onions. |
| AR | عدس وأرز على الطريقة اللبنانية | الطبق الدافئ من مطبخ الجدّات اللبنانيات: عدس وأرز مطهوّان معًا، يعلوهما البصل المحمّر. |

#### ART00055 · Plat Falafel

sortIndex `1` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Assiette de falafels croustillants | Falafels dorés servis en assiette avec leurs accompagnements et une sauce tahini. |
| EN | A plate of crispy falafel | Golden falafel served as a plate with sides and tahini sauce. |
| AR | صحن فلافل مقرمشة | أقراص فلافل ذهبية تُقدَّم في صحن مع المرافقات وصلصة الطحينة. |

#### ART00051 · Plat Foie d'agneau (200g)

sortIndex `2`

| | shortDescription | description |
|---|---|---|
| FR | Foie d'agneau tendre et épicé | 200 g de foie d'agneau tendre, assaisonné aux épices et servi en assiette. |
| EN | Tender, spiced lamb liver | 200 g of tender lamb liver seasoned with spices, served as a plate. |
| AR | سودا غنم طرية ومتبّلة | 200 غ من سودا الغنم الطرية المتبّلة بالبهارات، تُقدَّم في صحن. |

#### ART00054 · Plat Shawarma Mix

sortIndex `3` · tags `best-seller` · promo -10 %

| | shortDescription | description |
|---|---|---|
| FR | Poulet et viande réunis | Le meilleur des deux shawarmas, poulet et viande, servis en assiette avec leurs sauces. |
| EN | Chicken and meat together | The best of both shawarmas, chicken and meat, served as a plate with their sauces. |
| AR | دجاج ولحمة معًا | أفضل ما في الشاورما، دجاج ولحمة، تُقدَّم في صحن مع صلصاتها. |

#### ART00053 · Plat Shawarma Poulet (200g)

sortIndex `4`

| | shortDescription | description |
|---|---|---|
| FR | Assiette de shawarma poulet | 200 g de shawarma de poulet mariné et rôti à la broche, servi en assiette avec sauce à l'ail. |
| EN | Chicken shawarma on a plate | 200 g of marinated, spit-roasted chicken shawarma, served as a plate with garlic sauce. |
| AR | صحن شاورما دجاج | 200 غ من شاورما الدجاج المتبّل المشوي على السيخ، تُقدَّم في صحن مع صلصة الثوم. |

#### ART00052 · Plat Shawarma Viande (200g)

sortIndex `5`

| | shortDescription | description |
|---|---|---|
| FR | Assiette de shawarma viande | 200 g de shawarma de viande épicée, finement tranchée, servie en assiette avec sauce tahini. |
| EN | Meat shawarma on a plate | 200 g of spiced meat shawarma, thinly sliced and served as a plate with tahini sauce. |
| AR | صحن شاورما لحمة | 200 غ من شاورما اللحم المتبّلة المقطّعة شرائح رقيقة، تُقدَّم في صحن مع صلصة الطحينة. |

#### ART00057 · Riz aux légumes

sortIndex `6` · tags `vegetarian`

| | shortDescription | description |
|---|---|---|
| FR | Riz parfumé aux légumes | Riz moelleux cuit avec des légumes : un accompagnement léger et coloré. |
| EN | Fragrant rice with vegetables | Fluffy rice cooked with vegetables, a light and colorful side. |
| AR | أرز عطر بالخضار | أرز طري مطهو مع الخضار، طبق جانبي خفيف وملوّن. |

#### ART00056 · Riz Vermicelle

sortIndex `7`

| | shortDescription | description |
|---|---|---|
| FR | Riz libanais aux vermicelles | Le riz libanais traditionnel aux vermicelles dorés au beurre, l'accompagnement parfait des grillades. |
| EN | Lebanese rice with vermicelli | Traditional Lebanese rice with butter-toasted vermicelli, the perfect partner for grills. |
| AR | أرز لبناني بالشعيرية | الأرز اللبناني التقليدي مع الشعيرية المحمّرة بالزبدة، الرفيق المثالي للمشاوي. |

### CTG00009 · À la pièce

#### ART00060 · 12 pièces à la demande

sortIndex `0` · tags `sharing`

| | shortDescription | description |
|---|---|---|
| FR | Composez vos 12 pièces | Choisissez 12 pièces parmi fromage, zaatar, lahmé b'ajine ou pizza : idéal pour partager. |
| EN | Build your own dozen | Pick 12 pieces from cheese, zaatar, lahm bi ajeen or pizza, ideal for sharing. |
| AR | اختر 12 قطعة على ذوقك | اختر 12 قطعة من الجبنة أو الزعتر أو اللحم بعجين أو البيتزا، مثالية للمشاركة. |

#### ART00059 · Une pièce

sortIndex `1`

| | shortDescription | description |
|---|---|---|
| FR | Fromage / Zaatar / Lahmé b'ajine / Pizza | Une petite pièce au choix, tout juste sortie du four : fromage, zaatar, lahmé b'ajine ou pizza. Parfaite pour une petite faim. |
| EN | Cheese / Zaatar / Lahm bi ajeen / Pizza | One small oven-fresh piece of your choice: cheese, zaatar, lahm bi ajeen or pizza. Perfect for a quick craving. |
| AR | جبنة / زعتر / لحم بعجين / بيتزا | قطعة صغيرة طازجة من الفرن على اختيارك: جبنة أو زعتر أو لحم بعجين أو بيتزا. مثالية لجوع خفيف. |

### CTG00010 · Extras & Desserts

#### ART00071 · Ail Extra

sortIndex `0`

| | shortDescription | description |
|---|---|---|
| FR | Supplément sauce à l'ail | Une portion supplémentaire de notre sauce à l'ail crémeuse, pour ceux qui n'en ont jamais assez. |
| EN | An extra dose of toum | An extra portion of our creamy garlic sauce, for those who can never get enough. |
| AR | حصة إضافية من التوم | حصة إضافية من صلصة الثوم الكريمية، لمن لا يكتفي منها أبدًا. |

#### ART00065 · Cheddar Extra

sortIndex `1`

| | shortDescription | description |
|---|---|---|
| FR | Supplément cheddar fondant | Ajoutez une touche de cheddar fondant à votre sandwich ou à votre plat. |
| EN | Add melted cheddar | Add a layer of melted cheddar to your sandwich or plate. |
| AR | أضف جبنة الشيدر الذائبة | أضف طبقة من جبنة الشيدر الذائبة إلى سندويشك أو طبقك. |

#### ART00061 · Croissant

sortIndex `2`

| | shortDescription | description |
|---|---|---|
| FR | Viennoiserie dorée et feuilletée | Un croissant doré et feuilleté, parfait avec un café. |
| EN | Golden, flaky pastry | A golden, flaky croissant, perfect with a coffee. |
| AR | معجنات ذهبية مورّقة | كرواسون ذهبي ومورّق، مثالي مع فنجان قهوة. |

#### ART00074 · Hommos

sortIndex `3`

| | shortDescription | description |
|---|---|---|
| FR | Petite portion de houmous | Une portion de notre houmous crémeux pour accompagner votre sandwich ou votre plat. |
| EN | A side of hummus | A portion of our creamy hummus to go with your sandwich or plate. |
| AR | حصة حمص إضافية | حصة من حمصنا الكريمي لترافق سندويشك أو طبقك. |

#### ART00064 · Mozzarella Extra

sortIndex `4`

| | shortDescription | description |
|---|---|---|
| FR | Supplément mozzarella filante | Encore plus de mozzarella fondante sur votre pizza ou votre man'ouché. |
| EN | More stretchy mozzarella | Even more melted mozzarella on your pizza or man'oushe. |
| AR | مزيد من الموزاريلا الذائبة | مزيد من الموزاريلا الذائبة على البيتزا أو المنقوشة. |

#### ART00062 · Pain au chocolat

sortIndex `5`

| | shortDescription | description |
|---|---|---|
| FR | Feuilleté au cœur chocolaté | Une pâte feuilletée dorée renfermant du chocolat, idéale au petit-déjeuner ou au goûter. |
| EN | Flaky pastry, chocolate center | Golden puff pastry with a chocolate center, ideal for breakfast or an afternoon treat. |
| AR | معجنات مورّقة بقلب من الشوكولاتة | عجينة مورّقة ذهبية بقلب من الشوكولاتة، مثالية للفطور أو لوجبة خفيفة بعد الظهر. |

#### ART00063 · Pain Supplémentaire

sortIndex `6`

| | shortDescription | description |
|---|---|---|
| FR | Pain libanais en plus | Un pain libanais supplémentaire pour saucer le houmous jusqu'à la dernière bouchée. |
| EN | Extra Lebanese bread | An extra Lebanese bread to scoop up every last bit of hummus. |
| AR | رغيف خبز لبناني إضافي | رغيف خبز لبناني إضافي لتغميس الحمص حتى آخر لقمة. |

#### ART00072 · Pièce Falafel

sortIndex `7`

| | shortDescription | description |
|---|---|---|
| FR | Un falafel croustillant | Un falafel à l'unité, doré et croustillant, à ajouter à votre commande. |
| EN | One crispy falafel | A single golden, crispy falafel to add to your order. |
| AR | قرص فلافل مقرمش | قرص فلافل واحد ذهبي ومقرمش لإضافته إلى طلبك. |

#### ART00073 · Pièce Kebbé

sortIndex `8`

| | shortDescription | description |
|---|---|---|
| FR | Une kebbé frite | Une kebbé à l'unité, croustillante et farcie de viande épicée. |
| EN | One fried kibbeh | A single crispy kibbeh stuffed with spiced meat. |
| AR | حبة كبة مقلية | حبة كبة واحدة مقرمشة ومحشوة باللحم المتبّل. |

#### ART00070 · Portion de Frites

sortIndex `9`

| | shortDescription | description |
|---|---|---|
| FR | Portion | Une portion de frites dorées et croustillantes, à ajouter à n'importe quel repas. |
| EN | Portion | A portion of golden, crispy fries to add to any meal. |
| AR | حصة | حصة من البطاطا المقلية الذهبية المقرمشة، تُضاف إلى أي وجبة. |

#### ART00066 · Président Extra

sortIndex `10`

| | shortDescription | description |
|---|---|---|
| FR | Supplément fromage Président | Une portion de fromage fondu Président pour rendre votre sandwich encore plus crémeux. |
| EN | Président cheese add-on | A portion of creamy Président cheese to make your sandwich even richer. |
| AR | إضافة جبنة بريزيدون | حصة من جبنة بريزيدون الكريمية لتجعل سندويشك أغنى. |

#### ART00068 · Supplément Shawarma

sortIndex `11`

| | shortDescription | description |
|---|---|---|
| FR | Portion | Une portion supplémentaire de shawarma pour un sandwich ou un plat encore plus généreux. |
| EN | Portion | An extra portion of shawarma for an even more generous sandwich or plate. |
| AR | حصة | حصة إضافية من الشاورما لسندويش أو طبق أكثر سخاءً. |

#### ART00067 · Supplément Taouk

sortIndex `12`

| | shortDescription | description |
|---|---|---|
| FR | Portion | Une portion supplémentaire de shish taouk mariné et grillé. |
| EN | Portion | An extra portion of marinated, grilled shish taouk. |
| AR | حصة | حصة إضافية من شيش طاووق المتبّل والمشوي. |

#### ART00069 · Supplément Viande

sortIndex `13`

| | shortDescription | description |
|---|---|---|
| FR | Portion | Une portion supplémentaire de viande grillée, pour les grands appétits. |
| EN | Portion | An extra portion of grilled meat for big appetites. |
| AR | حصة | حصة إضافية من اللحم المشوي للشهيات الكبيرة. |

### CTG00011 · Boissons chaudes

#### ART00076 · Café Crème

sortIndex `0`

| | shortDescription | description |
|---|---|---|
| FR | Express adouci au lait | Un express allongé de lait chaud et mousseux, doux et réconfortant. |
| EN | Espresso softened with milk | An espresso topped up with hot, frothy milk, smooth and comforting. |
| AR | إسبريسو مع الحليب | إسبريسو مع حليب ساخن ورغوي، ناعم ودافئ. |

#### ART00082 · Cappuccino

sortIndex `1`

| | shortDescription | description |
|---|---|---|
| FR | Mousse de lait onctueuse | Express, lait chaud et une généreuse couche de mousse de lait onctueuse. |
| EN | Velvety milk foam | Espresso, hot milk and a generous cap of velvety foam. |
| AR | رغوة حليب ناعمة | إسبريسو وحليب ساخن وطبقة سخية من رغوة الحليب الناعمة. |

#### ART00075 · Capucin

sortIndex `2`

| | shortDescription | description |
|---|---|---|
| FR | Express et nuage de lait | Le petit café à la tunisienne : un express corsé adouci d'un nuage de lait. |
| EN | Espresso with a dash of milk | The Tunisian café favorite: a strong espresso softened with a splash of milk. |
| AR | إسبريسو مع قليل من الحليب | المفضّل في المقاهي التونسية: إسبريسو قوي مع رشّة حليب. |

#### ART00077 · Chocolat Chaud

sortIndex `3`

| | shortDescription | description |
|---|---|---|
| FR | Chocolat chaud riche et onctueux | Un chocolat chaud riche et velouté, pour un moment de douceur. |
| EN | Rich, velvety hot chocolate | A rich, velvety hot chocolate for a sweet, cozy moment. |
| AR | شوكولاتة ساخنة غنية وناعمة | شوكولاتة ساخنة غنية وكريمية للحظة دافئة وحلوة. |

#### ART00084 · Double Express

sortIndex `4`

| | shortDescription | description |
|---|---|---|
| FR | Deux fois plus d'intensité | Une double dose d'express corsé, pour les vrais amateurs de café. |
| EN | Twice the intensity | A double shot of bold espresso for true coffee lovers. |
| AR | ضعف القوة والنكهة | جرعة مزدوجة من الإسبريسو القوي لعشّاق القهوة الحقيقيين. |

#### ART00083 · Express

sortIndex `5`

| | shortDescription | description |
|---|---|---|
| FR | Court, corsé et aromatique | Un express serré et aromatique, couronné de sa crema dorée. |
| EN | Short, bold, aromatic | A short, aromatic espresso with a golden crema. |
| AR | قصير وقوي وعطر | إسبريسو مركّز وعطر بطبقة كريما ذهبية. |

#### ART00085 · Lebanese Café

sortIndex `6` · tags `signature`

| | shortDescription | description |
|---|---|---|
| FR | Café libanais à la cardamome | Café moulu très fin, préparé à l'ancienne dans une petite cafetière et parfumé à la cardamome. |
| EN | Lebanese coffee with cardamom | Finely ground coffee brewed the traditional way in a small pot, scented with cardamom. |
| AR | قهوة لبنانية بالهيل | بن مطحون ناعمًا يُحضَّر بالطريقة التقليدية في الركوة، ومعطّر بالهيل. |

#### ART00079 · Thé aux Amandes

sortIndex `7`

| | shortDescription | description |
|---|---|---|
| FR | Thé garni d'amandes | Un thé chaud servi avec des amandes, une tradition tunisienne aussi gourmande que conviviale. |
| EN | Tea topped with almonds | Hot tea served with almonds, a Tunisian tradition as indulgent as it is convivial. |
| AR | شاي مع اللوز | شاي ساخن يُقدَّم مع اللوز، تقليد تونسي شهي ودافئ. |

#### ART00080 · Thé aux Pignons

sortIndex `8` · tags `best-seller` · promo -15 %

| | shortDescription | description |
|---|---|---|
| FR | Thé aux pignons de pin | Le thé à la tunisienne, garni de pignons de pin croquants. Un incontournable. |
| EN | Tea with pine nuts | Tunisian-style tea topped with crunchy pine nuts. A must-try. |
| AR | شاي مع الصنوبر | شاي على الطريقة التونسية مع حبات الصنوبر المقرمشة. لا بدّ من تجربته. |

#### ART00081 · Thé Mix

sortIndex `9`

| | shortDescription | description |
|---|---|---|
| FR | Amandes et pignons réunis | Notre thé garni à la fois d'amandes et de pignons de pin, pour les gourmands qui ne veulent pas choisir. |
| EN | Almonds and pine nuts together | Our tea topped with both almonds and pine nuts, for those who don't want to choose. |
| AR | لوز وصنوبر معًا | شاينا مع اللوز والصنوبر معًا، لمن لا يريد الاختيار. |

#### ART00078 · Thé Vert / Nature

sortIndex `10`

| | shortDescription | description |
|---|---|---|
| FR | Thé vert ou nature | Un thé chaud tout simple, vert ou nature, à savourer après le repas. |
| EN | Green or plain tea | A simple hot tea, green or plain, to enjoy after your meal. |
| AR | شاي أخضر أو سادة | شاي ساخن بسيط، أخضر أو سادة، للاستمتاع به بعد الوجبة. |

### CTG00012 · Boissons froides

#### ART00093 · Bière Sans Alcool

sortIndex `0`

| | shortDescription | description |
|---|---|---|
| FR | Fraîche et sans alcool | Une bière sans alcool bien fraîche, parfaite avec les grillades. |
| EN | Chilled and alcohol-free | An ice-cold non-alcoholic beer, perfect with grilled dishes. |
| AR | منعشة وخالية من الكحول | بيرة خالية من الكحول مثلّجة، مثالية مع المشاوي. |

#### ART00092 · Boisson Energétique

sortIndex `1`

| | shortDescription | description |
|---|---|---|
| FR | Un coup de boost bien frais | Une canette de boisson énergisante servie bien fraîche. |
| EN | A chilled boost | A can of energy drink, served chilled. |
| AR | دفعة منعشة من النشاط | علبة مشروب طاقة تُقدَّم مثلّجة. |

#### ART00086 · Citronnade Fraîche

sortIndex `2`

| | shortDescription | description |
|---|---|---|
| FR | Acidulée et rafraîchissante | Une citronnade fraîche, acidulée et légèrement sucrée, idéale par temps chaud. |
| EN | Zesty and refreshing | A fresh lemonade, tangy and lightly sweet, ideal on a hot day. |
| AR | منعش وحامض | عصير ليمون طازج، حامض وحلو قليلًا، مثالي في الأيام الحارّة. |

#### ART00097 · Eau Gazeuse Grande

sortIndex `3`

| | shortDescription | description |
|---|---|---|
| FR | Grande bouteille pétillante | Une grande bouteille d'eau gazeuse bien fraîche, à partager à table. |
| EN | Large sparkling bottle | A large bottle of chilled sparkling water to share at the table. |
| AR | قارورة مياه غازية كبيرة | قارورة كبيرة من المياه الغازية الباردة للمشاركة على الطاولة. |

#### ART00096 · Eau Gazeuse Petite

sortIndex `4`

| | shortDescription | description |
|---|---|---|
| FR | Petite bouteille pétillante | Une petite bouteille d'eau gazeuse bien fraîche, pour accompagner votre repas. |
| EN | Small sparkling bottle | A small bottle of chilled sparkling water to go with your meal. |
| AR | قارورة مياه غازية صغيرة | قارورة صغيرة من المياه الغازية الباردة لترافق وجبتك. |

#### ART00095 · Eau Minérale Grandes (1.5L)

sortIndex `5`

| | shortDescription | description |
|---|---|---|
| FR | Grande bouteille d'eau plate | Une bouteille d'eau minérale de 1,5 L, fraîche et idéale à partager. |
| EN | Large still water | A 1.5 L bottle of chilled mineral water, ideal for sharing. |
| AR | قارورة مياه كبيرة | قارورة مياه معدنية سعة 1.5 لتر، باردة ومثالية للمشاركة. |

#### ART00094 · Eau Minérale Petite (0.5L)

sortIndex `6`

| | shortDescription | description |
|---|---|---|
| FR | Petite bouteille d'eau plate | Une bouteille d'eau minérale de 0,5 L, fraîche et pratique. |
| EN | Small still water | A 0.5 L bottle of chilled mineral water, handy and refreshing. |
| AR | قارورة مياه صغيرة | قارورة مياه معدنية سعة 0.5 لتر، باردة وعملية. |

#### ART00088 · Jus citron & fraise

sortIndex `7`

| | shortDescription | description |
|---|---|---|
| FR | Acidulé et fruité | Un mélange rafraîchissant de citron et de fraise, entre acidité et douceur. |
| EN | Tangy and fruity | A refreshing blend of lemon and strawberry, balancing tang and sweetness. |
| AR | حامض ومليء بالفاكهة | مزيج منعش من الليمون والفراولة، بين الحموضة والحلاوة. |

#### ART00087 · Jus de Fraise

sortIndex `8` · promo -1.5 TND

| | shortDescription | description |
|---|---|---|
| FR | Fraises mixées, pure gourmandise | Un jus de fraise onctueux et fruité, frais et gourmand. |
| EN | Blended strawberries, pure delight | A smooth, fruity strawberry juice, fresh and indulgent. |
| AR | فراولة مخفوقة بنكهة شهية | عصير فراولة كثيف ومليء بالفاكهة، منعش وشهي. |

#### ART00090 · Jus de saison

sortIndex `9`

| | shortDescription | description |
|---|---|---|
| FR | Le fruit du moment | Un jus préparé avec le fruit de saison, selon ce que propose le marché. |
| EN | The fruit of the moment | A juice made with whatever fruit is in season, depending on the market. |
| AR | فاكهة الموسم | عصير محضّر من فاكهة الموسم حسب ما يتوفّر في السوق. |

#### ART00089 · Mojito

sortIndex `10`

| | shortDescription | description |
|---|---|---|
| FR | Menthe et citron vert, sans alcool | Un mojito sans alcool à la menthe fraîche et au citron vert, pétillant et désaltérant. |
| EN | Mint and lime, alcohol-free | An alcohol-free mojito with fresh mint and lime, sparkling and thirst-quenching. |
| AR | نعناع وليمون أخضر بدون كحول | موهيتو خالٍ من الكحول بالنعناع الطازج والليمون الأخضر، فوّار ومنعش. |

#### ART00091 · Soda / Canette

sortIndex `11`

| | shortDescription | description |
|---|---|---|
| FR | Soda en canette bien frais | Une canette de soda au choix, servie bien fraîche. |
| EN | Chilled canned soda | A can of soda of your choice, served ice-cold. |
| AR | مشروب غازي بارد في علبة | علبة مشروب غازي من اختيارك، تُقدَّم باردة جدًا. |

### CTG00013 · Dose

#### ART00099 · Amandes

sortIndex `0`

| | shortDescription | description |
|---|---|---|
| FR | Des amandes pour votre thé | Une dose d'amandes à ajouter à votre thé pour encore plus de gourmandise. |
| EN | Almonds for your tea | A serving of almonds to add to your tea for extra indulgence. |
| AR | حصة لوز لشايك | حصة من اللوز تُضاف إلى شايك لمزيد من المتعة. |

#### ART00098 · Dose Sirop

sortIndex `1`

| | shortDescription | description |
|---|---|---|
| FR | Une touche de sirop | Une dose de sirop pour parfumer et sucrer votre boisson. |
| EN | A splash of syrup | A shot of syrup to flavor and sweeten your drink. |
| AR | لمسة من السيروب | جرعة من السيروب لتنكيه مشروبك وتحليته. |

#### ART00101 · Nestlé

sortIndex `2`

| | shortDescription | description |
|---|---|---|
| FR | Lait concentré sucré Nestlé | Une dose de lait concentré sucré Nestlé pour adoucir votre café ou votre boisson. |
| EN | Sweetened condensed milk | A dose of Nestlé sweetened condensed milk to sweeten your coffee or drink. |
| AR | حليب مكثّف محلّى | جرعة من حليب نستله المكثّف المحلّى لتحلية قهوتك أو مشروبك. |

#### ART00100 · Pignons

sortIndex `3`

| | shortDescription | description |
|---|---|---|
| FR | Des pignons pour votre thé | Une dose de pignons de pin à ajouter à votre thé, à la tunisienne. |
| EN | Pine nuts for your tea | A serving of pine nuts to add to your tea, Tunisian style. |
| AR | حصة صنوبر لشايك | حصة من الصنوبر تُضاف إلى شايك على الطريقة التونسية. |

## 7. Delivery article

Article `art-J-Qk_1GvQ5` (ART00001, `isBillingExtra = true`, 8.000 TND) has no translations. Add three `ArticleTranslation` rows:

| language | designation |
|---|---|
| FR | Livraison |
| EN | Delivery |
| AR | التوصيل |

## 8. Promotions

Table `Discount`, `idOrg = org-al-raouche`, `idEtb = al-raouche`, `idClient = null`. `PERCENT` takes a percentage, `VALUE` an amount in TND. The website and `placeOrder` only apply a discount between `startDate` and `endDate`.

| reference | Article | value | profitType | designation | startDate | endDate |
|---|---|---|---|---|---|---|
| REM00001 | ART00037 Plateau Familial / Spécial Roucha | 15 | `PERCENT` | -15% | 2026-12-01 | 2027-03-31 |
| REM00002 | ART00036 Grillade Mixte (Mix Grill) | 7 | `VALUE` | -7 TND | 2026-12-01 | 2027-03-31 |
| REM00003 | ART00030 Sandwich Raoucha | 20 | `PERCENT` | -20% | 2026-12-01 | 2027-03-31 |
| REM00004 | ART00004 Hommos Shawarma | 10 | `PERCENT` | -10% | 2026-12-01 | 2027-03-31 |
| REM00005 | ART00050 Pizza Shawarma Poulet | 4 | `VALUE` | -4 TND | 2026-12-01 | 2027-03-31 |
| REM00006 | ART00016 Man'ouché Zaatar | 20 | `PERCENT` | -20% | 2026-12-01 | 2027-03-31 |
| REM00007 | ART00054 Plat Shawarma Mix | 10 | `PERCENT` | -10% | 2026-12-01 | 2027-03-31 |
| REM00008 | ART00023 Arayes Kafta | 2.5 | `VALUE` | -2.5 TND | 2026-12-01 | 2027-03-31 |
| REM00009 | ART00080 Thé aux Pignons | 15 | `PERCENT` | -15% | 2026-12-01 | 2027-03-31 |
| REM00010 | ART00087 Jus de Fraise | 1.5 | `VALUE` | -1.5 TND | 2026-12-01 | 2027-03-31 |

## 9. Tags

> [!WARNING]
> `Tag` is shared by every tenant (no `idOrg`, unique `name` and `slug`). Adding these five makes them visible to all shops. None of these slugs exists yet.

| slug | name | nameFr | group |
|---|---|---|---|
| `signature` | Signature | Signature | feature |
| `best-seller` | Best seller | Best-seller | feature |
| `spicy` | Spicy | Épicé | taste |
| `vegetarian` | Vegetarian | Végétarien | diet |
| `sharing` | To share | À partager | audience |

`Tag` has no Arabic column; the website translates tag labels itself.

Then one `ArticleTag` row (`idArticle`, `idTag`) per dish:

| Tag | Dishes |
|---|---|
| `signature` (8) | ART00004 Hommos Shawarma, ART00016 Man'ouché Zaatar, ART00023 Arayes Kafta, ART00030 Sandwich Raoucha, ART00036 Grillade Mixte (Mix Grill), ART00037 Plateau Familial / Spécial Roucha, ART00038 Plateau Royale (Grillades de Luxe), ART00085 Lebanese Café |
| `best-seller` (8) | ART00002 Hommos (Hummus), ART00010 Tabbouleh (Taboulé libanais), ART00011 Fattouche, ART00033 Shish Taouk (Poulet Mariné), ART00040 Sandwich Shawarma Poulet, ART00042 Sandwich Falafel, ART00054 Plat Shawarma Mix, ART00080 Thé aux Pignons |
| `spicy` (5) | ART00006 Batata Harra, ART00012 Salade Mechouia, ART00019 Man'ouché Piquante (Harra), ART00020 Man'ouché Harra avec Fromage, ART00030 Sandwich Raoucha |
| `vegetarian` (23) | ART00002 Hommos (Hummus), ART00005 Frites de Pomme de Terre, ART00006 Batata Harra, ART00007 Rkakat Fromage, ART00009 Feuilles de Vigne (Warak Enab), ART00010 Tabbouleh (Taboulé libanais), ART00011 Fattouche, ART00012 Salade Mechouia, ART00014 Sauce à l'Ail, ART00015 Soupe de lentilles, ART00016 Man'ouché Zaatar, ART00017 Man'ouché Fromage, ART00019 Man'ouché Piquante (Harra), ART00020 Man'ouché Harra avec Fromage, ART00022 Man'ouché Mixte Fromage et thym, ART00041 Sandwich Batata, ART00042 Sandwich Falafel, ART00044 Pizza Margherita, ART00045 Pizza 4 Fromages, ART00048 Pizza Végétarienne, ART00055 Plat Falafel, ART00057 Riz aux légumes, ART00058 Plat de mamie |
| `sharing` (5) | ART00003 Hommos Viande, ART00036 Grillade Mixte (Mix Grill), ART00037 Plateau Familial / Spécial Roucha, ART00038 Plateau Royale (Grillades de Luxe), ART00060 12 pièces à la demande |

## 10. Coupon codes

Table `vouchers`, `isActive = true`, `isAutoApply = false`, no client or article restriction, valid 2026-12-01 → 2027-06-30.

> [!NOTE]
> **To confirm.** The website is in test mode and accepts any code for 10 %. These are the three named codes it knows. The restaurant decides which codes really exist.

| code | designation | type | value | minOrderAmount |
|---|---|---|---|---|
| `RAOUCHE15` | -15 % sur la commande | `PERCENTAGE` | 15 | — |
| `BIENVENUE` | 5 DT offerts dès 30 DT | `FIXED_AMOUNT` | 5 | 30 |
| `LIVRAISON` | Livraison offerte dès 40 DT | `FREE_SHIPPING` | 0 | 40 |

## 11. Blog

The website shows each post in the reader's language, so every language gets its own category and post. The French post is the original; the EN and AR posts point to it with `translationOf`. `slug` is unique across all tenants; none of these slugs exists yet.

### 11.1 Categories

Table `BlogPostCategory`, `idOrg = org-al-raouche`, `idEtb = al-raouche`. The table has no language column; the language below is the one of the posts that use it.

| id | language | designation | slug | shortDescription |
|---|---|---|---|---|
| `bpc-recettes-fr` | FR | Recettes | `recettes` | Nos secrets de cuisine libanaise, des classiques expliqués simplement pour les refaire chez vous. |
| `bpc-recettes-en` | EN | Recipes | `recipes` | Our Lebanese kitchen secrets: the classics, simply explained so you can make them at home. |
| `bpc-recettes-ar` | AR | وصفات | `wasafat` | أسرار مطبخنا اللبناني: أطباق كلاسيكية نشرحها ببساطة لتحضّروها في بيوتكم. |
| `bpc-culture-fr` | FR | Culture & Traditions | `culture-et-traditions` | Histoires de table, rituels et coutumes qui font l'âme de la cuisine libanaise. |
| `bpc-culture-en` | EN | Culture & Traditions | `culture-and-traditions` | Stories of the table, rituals and customs that shape the soul of Lebanese food. |
| `bpc-culture-ar` | AR | ثقافة وتقاليد | `thaqafa-wa-taqalid` | حكايات المائدة والعادات والطقوس التي تصنع روح المطبخ اللبناني. |

### 11.2 Posts

Table `BlogPost`. `cover` paths are photos already on S3. `description` is the HTML body, given in section 11.4.

| id | language | translationOf | category | slug | publishedAt | cover |
|---|---|---|---|---|---|---|
| `bp-hummus-fr` | FR | — | `bpc-recettes-fr` | `secret-hommos-soyeux-et-toum` | 2026-09-18 | `org-al-raouche/hommos-hummus.webp` |
| `bp-hummus-en` | EN | `bp-hummus-fr` | `bpc-recettes-en` | `secret-silky-hummus-and-toum` | 2026-09-18 | `org-al-raouche/hommos-hummus.webp` |
| `bp-hummus-ar` | AR | `bp-hummus-fr` | `bpc-recettes-ar` | `asrar-al-hummus-wa-al-toum` | 2026-09-18 | `org-al-raouche/hommos-hummus.webp` |
| `bp-manouche-fr` | FR | — | `bpc-culture-fr` | `manouche-zaatar-petit-dejeuner-libanais` | 2026-10-09 | `org-al-raouche/manouche-zaatar.webp` |
| `bp-manouche-en` | EN | `bp-manouche-fr` | `bpc-culture-en` | `zaatar-manouche-lebanese-breakfast` | 2026-10-09 | `org-al-raouche/manouche-zaatar.webp` |
| `bp-manouche-ar` | AR | `bp-manouche-fr` | `bpc-culture-ar` | `manqoushet-al-zaatar-futur-al-lubnaniyin` | 2026-10-09 | `org-al-raouche/manouche-zaatar.webp` |
| `bp-mezze-fr` | FR | — | `bpc-culture-fr` | `art-du-mezze-partager-la-table` | 2026-11-06 | `org-al-raouche/entrees-mezze-libanais.webp` |
| `bp-mezze-en` | EN | `bp-mezze-fr` | `bpc-culture-en` | `art-of-mezze-sharing-the-table` | 2026-11-06 | `org-al-raouche/entrees-mezze-libanais.webp` |
| `bp-mezze-ar` | AR | `bp-mezze-fr` | `bpc-culture-ar` | `fann-al-maza-wa-al-mushaaraka` | 2026-11-06 | `org-al-raouche/entrees-mezze-libanais.webp` |
| `bp-raouche-fr` | FR | — | `bpc-culture-fr` | `de-raouche-a-sousse-histoire-de-notre-nom` | 2026-12-11 | `org-al-raouche/sandwich-raoucha.webp` |
| `bp-raouche-en` | EN | `bp-raouche-fr` | `bpc-culture-en` | `from-raouche-to-sousse-our-name` | 2026-12-11 | `org-al-raouche/sandwich-raoucha.webp` |
| `bp-raouche-ar` | AR | `bp-raouche-fr` | `bpc-culture-ar` | `min-al-raouche-ila-sousse-hikayat-ismina` | 2026-12-11 | `org-al-raouche/sandwich-raoucha.webp` |

### 11.3 Related dishes

Table `BlogPostRelatedArticles`, one row per post and dish. Add the same dishes to the post's EN and AR versions.

| Post (FR) | Dishes |
|---|---|
| `bp-hummus-fr` | ART00002 Hommos (Hummus), ART00014 Sauce à l'Ail, ART00004 Hommos Shawarma, ART00003 Hommos Viande |
| `bp-manouche-fr` | ART00016 Man'ouché Zaatar, ART00022 Man'ouché Mixte Fromage et thym, ART00017 Man'ouché Fromage, ART00060 12 pièces à la demande |
| `bp-mezze-fr` | ART00010 Tabbouleh (Taboulé libanais), ART00011 Fattouche, ART00009 Feuilles de Vigne (Warak Enab), ART00013 Kebbé Frit |
| `bp-raouche-fr` | ART00030 Sandwich Raoucha, ART00037 Plateau Familial / Spécial Roucha, ART00085 Lebanese Café |

### 11.4 Post texts

<details><summary><code>bp-hummus-fr</code> (FR) Le secret d'un hommos soyeux et d'un toum parfait</summary>

| Field | Value |
|---|---|
| title | Le secret d'un hommos soyeux et d'un toum parfait |
| shortDescription | Pois chiches bien cuits, tahini généreux, eau glacée : nos astuces pour un hommos lisse comme au Liban, et un toum qui ne tranche pas. |
| metaTitle | Hommos soyeux et toum : nos secrets \| Al Raouche Sousse |
| metaDescription | Nos astuces pour un hommos lisse et léger et une sauce à l'ail (toum) bien montée, comme au Liban. Par Al Raouche, restaurant libanais à Sousse. |

`description`:

```html
<p>Il y a des plats que l'on croit connaître par cœur, et puis un jour on goûte une version qui change tout. Le hommos fait partie de ceux-là. Chez Al Raouche, nous le servons comme on le sert au Liban : lisse, presque aérien, généreusement arrosé d'huile d'olive. À ses côtés, le toum, cette sauce à l'ail d'un blanc éclatant, accompagne nos grillades et nos sandwichs. Voici ce qui fait, selon nous, la différence.</p>
<h2>Le hommos : une affaire de patience</h2>
<p>La recette tient en quelques ingrédients : pois chiches, tahini (crème de sésame), citron, ail et sel. Tout se joue dans les gestes.</p>
<h3>1. Bien tremper et bien cuire</h3>
<p>Les pois chiches secs trempent toute une nuit dans beaucoup d'eau. Ils cuisent ensuite longuement, jusqu'à s'écraser sans effort entre deux doigts. Une pincée de bicarbonate dans l'eau de cuisson aide à les attendrir. Un pois chiche à peine cuit donnera toujours une purée granuleuse.</p>
<h3>2. Mixer chaud, et longtemps</h3>
<p>On mixe les pois chiches encore tièdes, avant qu'ils ne refroidissent. On laisse tourner le mixeur plusieurs minutes, bien plus longtemps qu'on ne le pense. C'est là que la texture devient soyeuse.</p>
<h3>3. Le tahini, sans avarice</h3>
<p>Un bon tahini, bien mélangé dans son pot, apporte la rondeur et ce goût légèrement grillé. On l'ajoute avec le jus de citron et l'ail, puis on détend avec un peu d'eau glacée. L'eau froide fait blanchir et mousser le mélange : c'est l'astuce qui donne ce hommos clair et léger.</p>
<h3>4. Goûter, rectifier</h3>
<p>Plus de citron pour la fraîcheur, une pointe de sel pour réveiller le tout. Le hommos doit être équilibré : ni trop acide, ni trop lourd.</p>
<h2>Le service, à la libanaise</h2>
<p>On étale le hommos dans une assiette creuse en traçant un sillon au dos de la cuillère. On y verse un filet d'huile d'olive, une pincée de paprika ou de cumin, quelques pois chiches entiers et un peu de persil. Puis on le mange avec du pain libanais tiède, en le saisissant du bout des doigts.</p>
<p>Chez nous, il se décline aussi en <strong>hommos shawarma</strong> ou <strong>hommos viande</strong>, garnis de viande chaude qui se mêle à la purée. Un repas à lui seul.</p>
<h2>Le toum : l'émulsion qui intimide</h2>
<p>Le toum est une sauce à base d'ail, d'huile neutre, de citron et de sel. Pas d'œuf, pas de crème : sa texture ferme et blanche vient uniquement de l'émulsion, comme une mayonnaise.</p>
<ul>
<li><strong>Un ail frais</strong>, débarrassé de son germe pour plus de douceur.</li>
<li><strong>De l'huile versée en mince filet</strong>, très lentement, pendant que l'appareil tourne.</li>
<li><strong>Du citron en alternance</strong> avec l'huile, pour stabiliser la sauce.</li>
<li><strong>De la patience</strong> : si l'on verse trop vite, l'émulsion tranche.</li>
</ul>
<blockquote>Un bon toum se tient tout seul sur la cuillère et pique juste ce qu'il faut.</blockquote>
<p>Il se marie avec le shish taouk, la shawarma au poulet, les frites ou un simple morceau de pain. Une fois qu'on y a goûté, il est difficile de s'en passer.</p>
<h2>À vous de jouer… ou de passer nous voir</h2>
<p>Ces recettes sont simples, mais elles demandent du temps et un peu d'entraînement. Si vous voulez d'abord savoir à quoi vous attendre, venez goûter les nôtres rue des Palmiers, à Sousse. Un hommos, un pot de toum, du pain chaud : la meilleure façon de commencer un repas libanais.</p>
```

</details>

<details><summary><code>bp-hummus-en</code> (EN) The secret to silky hummus and perfect toum</summary>

| Field | Value |
|---|---|
| title | The secret to silky hummus and perfect toum |
| shortDescription | Well-cooked chickpeas, generous tahini, ice-cold water: our tips for hummus as smooth as in Lebanon, and toum that never splits. |
| metaTitle | Silky hummus and toum: our secrets \| Al Raouche Sousse |
| metaDescription | Our tips for smooth, light hummus and a firm Lebanese garlic sauce (toum). From Al Raouche, Lebanese restaurant in Sousse. |

`description`:

```html
<p>Some dishes you think you know by heart, until one day you taste a version that changes everything. Hummus is one of them. At Al Raouche we serve it the way it is served in Lebanon: smooth, almost airy, generously drizzled with olive oil. Alongside it comes toum, the bright white garlic sauce that goes with our grills and sandwiches. Here is what, in our view, makes the difference.</p>
<h2>Hummus: a matter of patience</h2>
<p>The recipe fits in a handful of ingredients: chickpeas, tahini (sesame paste), lemon, garlic and salt. Everything depends on technique.</p>
<h3>1. Soak well, cook well</h3>
<p>Dried chickpeas soak overnight in plenty of water. They then simmer for a long time, until they crush effortlessly between two fingers. A pinch of baking soda in the cooking water helps soften them. Undercooked chickpeas will always give a grainy purée.</p>
<h3>2. Blend warm, and blend long</h3>
<p>Blend the chickpeas while still warm, before they cool down. Let the blender run for several minutes, much longer than you would expect. That is when the texture turns silky.</p>
<h3>3. Don't be stingy with tahini</h3>
<p>A good tahini, well stirred in its jar, brings roundness and a gently toasted flavour. Add it with the lemon juice and garlic, then loosen everything with a little ice-cold water. Cold water makes the mixture lighten and turn pale: that is the trick behind a light, creamy hummus.</p>
<h3>4. Taste and adjust</h3>
<p>More lemon for freshness, a little salt to wake it all up. Hummus should be balanced: neither too sharp nor too heavy.</p>
<h2>Serving it the Lebanese way</h2>
<p>Spread the hummus in a shallow bowl and draw a swirl with the back of a spoon. Pour olive oil into the groove, add a pinch of paprika or cumin, a few whole chickpeas and some parsley. Then scoop it up with warm Lebanese bread, using your fingers.</p>
<p>We also serve it as <strong>hummus shawarma</strong> or <strong>hummus with meat</strong>, topped with hot meat that melts into the purée. A meal in itself.</p>
<h2>Toum: the emulsion people fear</h2>
<p>Toum is made from garlic, neutral oil, lemon and salt. No egg, no cream: its firm white texture comes purely from emulsion, just like mayonnaise.</p>
<ul>
<li><strong>Fresh garlic</strong>, with the green germ removed for a gentler taste.</li>
<li><strong>Oil poured in a thin stream</strong>, very slowly, while the machine runs.</li>
<li><strong>Lemon added in turns</strong> with the oil to stabilise the sauce.</li>
<li><strong>Patience</strong>: pour too fast and the emulsion splits.</li>
</ul>
<blockquote>A good toum stands up on the spoon by itself and has just the right bite.</blockquote>
<p>It pairs with shish taouk, chicken shawarma, fries or a simple piece of bread. Once you have tried it, it is hard to go without.</p>
<h2>Your turn… or come and see us</h2>
<p>These recipes are simple, but they take time and a little practice. If you'd like to know what you are aiming for first, come and taste ours on Rue des Palmiers in Sousse. A bowl of hummus, a pot of toum, warm bread: the best way to start a Lebanese meal.</p>
```

</details>

<details><summary><code>bp-hummus-ar</code> (AR) سرّ الحمص الحريري وصلصة الثوم المثالية</summary>

| Field | Value |
|---|---|
| title | سرّ الحمص الحريري وصلصة الثوم المثالية |
| shortDescription | حمص مطهو جيدًا، طحينة سخية، وماء مثلّج: نصائحنا لحمص ناعم كما في لبنان، وصلصة ثوم لا تنفصل. |
| metaTitle | أسرار الحمص الحريري وصلصة الثوم \| الروشة سوسة |
| metaDescription | نصائحنا لتحضير حمص ناعم وخفيف وصلصة ثوم لبنانية متماسكة. من مطعم الروشة اللبناني في سوسة. |

`description`:

```html
<p>هناك أطباق نظنّ أننا نعرفها جيدًا، إلى أن نتذوّق يومًا نسخةً تغيّر كل شيء. الحمص واحد منها. في الروشة نقدّمه كما يُقدَّم في لبنان: ناعمًا، خفيفًا كأنه هواء، مغمورًا بزيت الزيتون. وإلى جانبه الثوم، تلك الصلصة البيضاء الناصعة التي ترافق مشاوينا وسندويشاتنا. إليكم ما يصنع الفرق في رأينا.</p>
<h2>الحمص: مسألة صبر</h2>
<p>الوصفة بسيطة المكوّنات: حمص حب، طحينة، ليمون، ثوم وملح. لكن السرّ كله في طريقة العمل.</p>
<h3>١. نقع جيد وطهي جيد</h3>
<p>يُنقع الحمص الجاف ليلة كاملة في كمية وفيرة من الماء، ثم يُسلق طويلًا حتى يُهرس بسهولة بين إصبعين. رشّة صغيرة من بيكربونات الصوديوم في ماء السلق تساعد على تطريته. الحمص غير المستوي جيدًا يعطي دائمًا هريسًا خشنًا.</p>
<h3>٢. يُخلط دافئًا ولوقت طويل</h3>
<p>يُخلط الحمص وهو لا يزال دافئًا قبل أن يبرد، ويُترك الخلاط يعمل عدة دقائق، أطول بكثير مما نتوقع. عندها يصبح القوام حريريًا.</p>
<h3>٣. طحينة بلا بخل</h3>
<p>طحينة جيدة، مقلّبة جيدًا في علبتها، تمنح الطبق استدارة في الطعم ونكهة محمّصة خفيفة. تُضاف مع عصير الليمون والثوم، ثم يُخفَّف الخليط بقليل من الماء المثلّج. الماء البارد يجعل الخليط أفتح لونًا وأخفّ قوامًا، وهذه هي الحيلة وراء الحمص الكريمي الخفيف.</p>
<h3>٤. تذوّق وعدّل</h3>
<p>مزيد من الليمون للانتعاش، وقليل من الملح لإيقاظ النكهات. يجب أن يكون الحمص متوازنًا: لا حامضًا أكثر من اللازم ولا ثقيلًا.</p>
<h2>التقديم على الطريقة اللبنانية</h2>
<p>يُفرد الحمص في صحن عميق ويُرسم فيه أخدود بظهر الملعقة، ثم يُسكب فيه زيت الزيتون وتُرشّ عليه رشّة من البابريكا أو الكمون، مع بعض حبات الحمص الكاملة وقليل من البقدونس. ويؤكل بالخبز اللبناني الدافئ باليد.</p>
<p>نقدّمه أيضًا <strong>حمص بالشاورما</strong> و<strong>حمص باللحمة</strong>، مغطّى باللحم الساخن الذي يمتزج بالهريس. وجبة كاملة بحدّ ذاتها.</p>
<h2>الثوم: المستحلب الذي يُخيف الكثيرين</h2>
<p>تُحضَّر صلصة الثوم من الثوم والزيت النباتي والليمون والملح. لا بيض ولا قشطة: قوامها الأبيض المتماسك يأتي من الاستحلاب وحده، تمامًا كالمايونيز.</p>
<ul>
<li><strong>ثوم طازج</strong> تُنزع منه النبتة الخضراء ليصبح طعمه ألطف.</li>
<li><strong>زيت يُسكب خيطًا رفيعًا</strong> وببطء شديد أثناء عمل الجهاز.</li>
<li><strong>ليمون بالتناوب</strong> مع الزيت لتثبيت الصلصة.</li>
<li><strong>الصبر</strong>: إذا سُكب الزيت بسرعة انفصل المستحلب.</li>
</ul>
<blockquote>صلصة الثوم الجيدة تقف وحدها على الملعقة، ولها لذعة بالقدر المناسب.</blockquote>
<p>تتناغم مع شيش طاووق وشاورما الدجاج والبطاطا المقلية، أو مع قطعة خبز بسيطة. ومن يتذوّقها مرة يصعب عليه الاستغناء عنها.</p>
<h2>جرّبوا بأنفسكم… أو زورونا</h2>
<p>هذه الوصفات بسيطة، لكنها تحتاج إلى وقت وقليل من التمرين. وإن أردتم أن تعرفوا أولًا ما الطعم الذي تسعون إليه، تعالوا وتذوّقوا ما نحضّره في نهج النخيل بسوسة. صحن حمص، وعلبة ثوم، وخبز ساخن: أجمل بداية لوجبة لبنانية.</p>
```

</details>

<details><summary><code>bp-manouche-fr</code> (FR) La man'ouché zaatar, le petit-déjeuner des Libanais</summary>

| Field | Value |
|---|---|
| title | La man'ouché zaatar, le petit-déjeuner des Libanais |
| shortDescription | Galette fine, za'atar et huile d'olive : découvrez le rituel matinal le plus aimé du Liban et toutes ses variantes. |
| metaTitle | Man'ouché zaatar : la tradition du petit-déjeuner libanais \| Al Raouche |
| metaDescription | Tout sur la man'ouché, galette libanaise au za'atar : origine, façon de la manger et variantes. À découvrir chez Al Raouche, à Sousse. |

`description`:

```html
<p>Au Liban, la journée commence souvent par une odeur : celle du pain qui cuit et du thym qui grille. Dans chaque quartier, le four du coin prépare dès le matin des man'ouchés, ces galettes rondes et fines que l'on emporte pliées en deux, encore brûlantes. Chez Al Raouche, nous avons voulu garder ce rituel vivant à Sousse.</p>
<h2>Qu'est-ce qu'une man'ouché ?</h2>
<p>Le mot vient de l'arabe <em>naqasha</em>, « graver » : avant d'être garnie, la pâte est pressée du bout des doigts, ce qui laisse de petits creux où l'huile et les herbes viennent se loger. La pâte est simple, faite de farine, d'eau, de levure, de sel et d'un peu d'huile. Elle est étalée finement, garnie, puis cuite rapidement dans un four très chaud.</p>
<h2>Le za'atar, cœur de la tradition</h2>
<p>La version la plus emblématique est la <strong>man'ouché zaatar</strong>. Le za'atar est un mélange d'herbes séchées de la famille du thym, de graines de sésame grillées et de sumac, cette baie rouge acidulée qui apporte une note citronnée. On le mélange à de l'huile d'olive pour former une pâte parfumée, étalée sur la galette avant la cuisson.</p>
<p>Le résultat : un bord légèrement croustillant, un centre tendre, et ce parfum herbacé, un peu acide, qui réveille mieux qu'un café.</p>
<blockquote>Au Liban, on dit volontiers que le za'atar « ouvre l'esprit ». Une jolie formule, à prendre comme un dicton plutôt que comme une promesse.</blockquote>
<h2>Comment la mange-t-on ?</h2>
<p>La man'ouché se mange avec les mains, souvent roulée ou pliée. Traditionnellement, on l'accompagne de :</p>
<ul>
<li>tranches de tomate et de concombre ;</li>
<li>feuilles de menthe fraîche ;</li>
<li>olives ;</li>
<li>un verre de thé bien chaud.</li>
</ul>
<p>C'est un petit-déjeuner de rue, sans façon, que l'on partage entre amis ou que l'on avale sur le chemin du travail. Mais elle trouve aussi sa place à toute heure de la journée.</p>
<h2>Les autres garnitures</h2>
<p>Autour du za'atar, toute une famille de man'ouchés s'est développée. Sur notre carte, vous trouverez :</p>
<ul>
<li><strong>Fromage</strong> : une couche de fromage fondant et doré, pour les gourmands.</li>
<li><strong>Mixte fromage et thym</strong> : la moitié za'atar, la moitié fromage, ou les deux mêlés. Le meilleur des deux mondes.</li>
<li><strong>Harra (piquante)</strong> : une garniture relevée de piment et d'épices, avec ou sans fromage.</li>
<li><strong>Kafté</strong> : de la viande hachée assaisonnée, pour une version plus copieuse.</li>
<li><strong>Lahm bi ajeen</strong> : la cousine à la viande, garnie d'un mélange de viande hachée, de tomate et d'oignon.</li>
</ul>
<h2>Un geste de partage</h2>
<p>Ce qui rend la man'ouché si attachante, c'est sa simplicité. Elle ne coûte pas cher, elle se prépare vite, et elle rassemble. Dans les familles libanaises, il n'est pas rare de commander une pile de man'ouchés variées pour le petit-déjeuner du week-end, que chacun pioche au centre de la table.</p>
<p>Vous pouvez faire de même chez nous : nos man'ouchés se commandent aussi à la pièce ou par douze, pour un brunch entre amis ou une réunion de famille.</p>
<h2>Notre conseil</h2>
<p>Si vous découvrez la man'ouché, commencez par la version za'atar, toute simple, avec un thé à la menthe ou un café libanais. Puis revenez pour la mixte fromage et thym. C'est souvent celle-là qui devient une habitude.</p>
```

</details>

<details><summary><code>bp-manouche-en</code> (EN) Za'atar man'ouché, the Lebanese breakfast</summary>

| Field | Value |
|---|---|
| title | Za'atar man'ouché, the Lebanese breakfast |
| shortDescription | Thin flatbread, za'atar and olive oil: discover Lebanon's best-loved morning ritual and all its variations. |
| metaTitle | Za'atar man'ouché: the Lebanese breakfast tradition \| Al Raouche |
| metaDescription | All about man'ouché, the Lebanese za'atar flatbread: origins, how to eat it and its variations. Try it at Al Raouche in Sousse. |

`description`:

```html
<p>In Lebanon, the day often begins with a smell: bread baking and thyme toasting. In every neighbourhood, the corner bakery starts making man'ouché in the early morning, thin round flatbreads that people carry off folded in half, still piping hot. At Al Raouche, we wanted to keep that ritual alive in Sousse.</p>
<h2>What is a man'ouché?</h2>
<p>The word comes from the Arabic <em>naqasha</em>, "to engrave": before topping, the dough is pressed with the fingertips, leaving little hollows where oil and herbs settle. The dough is simple, made from flour, water, yeast, salt and a little oil. It is rolled out thin, topped, then baked quickly in a very hot oven.</p>
<h2>Za'atar, the heart of the tradition</h2>
<p>The most iconic version is the <strong>za'atar man'ouché</strong>. Za'atar is a blend of dried thyme-family herbs, toasted sesame seeds and sumac, a tangy red berry that adds a lemony note. It is mixed with olive oil into a fragrant paste and spread over the dough before baking.</p>
<p>The result: a slightly crisp edge, a soft centre, and that herby, gently sour aroma that wakes you up better than coffee.</p>
<blockquote>In Lebanon people like to say that za'atar "opens the mind". A lovely saying, best taken as folklore rather than a promise.</blockquote>
<h2>How is it eaten?</h2>
<p>Man'ouché is eaten by hand, often rolled or folded. Traditionally it comes with:</p>
<ul>
<li>slices of tomato and cucumber;</li>
<li>fresh mint leaves;</li>
<li>olives;</li>
<li>a glass of hot tea.</li>
</ul>
<p>It is an unfussy street breakfast, shared with friends or eaten on the way to work. But it fits just as well at any time of day.</p>
<h2>Other toppings</h2>
<p>Around za'atar, a whole family of man'ouchés has grown. On our menu you'll find:</p>
<ul>
<li><strong>Cheese</strong>: a layer of melting, golden cheese for those with a hearty appetite.</li>
<li><strong>Mixed cheese and thyme</strong>: half za'atar, half cheese, or the two blended. The best of both worlds.</li>
<li><strong>Harra (spicy)</strong>: a topping fired up with chilli and spices, with or without cheese.</li>
<li><strong>Kafta</strong>: seasoned minced meat for a more filling version.</li>
<li><strong>Lahm bi ajeen</strong>: the meat cousin, topped with minced meat, tomato and onion.</li>
</ul>
<h2>A gesture of sharing</h2>
<p>What makes man'ouché so endearing is its simplicity. It is inexpensive, quick to make, and it brings people together. In Lebanese families it is common to order a stack of assorted man'ouchés for the weekend breakfast, with everyone reaching into the middle of the table.</p>
<p>You can do the same with us: our man'ouchés can be ordered by the piece or by the dozen, for a brunch with friends or a family gathering.</p>
<h2>Our tip</h2>
<p>If man'ouché is new to you, start with the plain za'atar version, with mint tea or a Lebanese coffee. Then come back for the mixed cheese and thyme. That is often the one that becomes a habit.</p>
```

</details>

<details><summary><code>bp-manouche-ar</code> (AR) منقوشة الزعتر، فطور اللبنانيين</summary>

| Field | Value |
|---|---|
| title | منقوشة الزعتر، فطور اللبنانيين |
| shortDescription | رغيف رقيق وزعتر وزيت زيتون: اكتشفوا الطقس الصباحي الأحبّ في لبنان وكل أنواعه. |
| metaTitle | منقوشة الزعتر: تقليد الفطور اللبناني \| الروشة |
| metaDescription | كل ما تريدون معرفته عن المنقوشة اللبنانية بالزعتر: أصلها وطريقة أكلها وأنواعها. تذوّقوها في الروشة بسوسة. |

`description`:

```html
<p>في لبنان، يبدأ النهار غالبًا برائحة: رائحة الخبز في الفرن والزعتر وهو يتحمّص. في كل حيّ، يبدأ فرن الزاوية منذ الصباح الباكر بتحضير المناقيش، تلك الأرغفة المستديرة الرقيقة التي تُحمل مطويّة على نصفين وهي لا تزال ساخنة. في الروشة، أردنا أن نُبقي هذا الطقس حيًّا في سوسة.</p>
<h2>ما هي المنقوشة؟</h2>
<p>الكلمة مشتقّة من الفعل <em>نَقَشَ</em>: فقبل وضع الحشوة، تُضغط العجينة بأطراف الأصابع فتترك فيها تجاويف صغيرة يستقرّ فيها الزيت والأعشاب. العجينة بسيطة: طحين وماء وخميرة وملح وقليل من الزيت. تُفرد رقيقة، ثم تُحشى وتُخبز بسرعة في فرن شديد الحرارة.</p>
<h2>الزعتر، قلب التقليد</h2>
<p>أشهر أنواعها <strong>منقوشة الزعتر</strong>. والزعتر خلطة من أعشاب مجفّفة من عائلة الصعتر مع السمسم المحمّص والسمّاق، تلك الحبّة الحمراء الحامضة التي تضيف نكهة تشبه الليمون. يُمزج بزيت الزيتون ليصبح عجينة عطرة تُدهن على الرغيف قبل الخَبز.</p>
<p>والنتيجة: أطراف مقرمشة قليلًا، ووسط طريّ، وعطر عشبيّ حامض خفيف يوقظك أفضل من القهوة.</p>
<blockquote>يحبّ اللبنانيون أن يقولوا إن الزعتر «بيفتّح الذهن». قول جميل، يؤخذ كمثل شعبي لا كوعد.</blockquote>
<h2>كيف تؤكل؟</h2>
<p>تؤكل المنقوشة باليد، ملفوفة أو مطويّة في الغالب. وتُرافقها تقليديًا:</p>
<ul>
<li>شرائح البندورة والخيار؛</li>
<li>أوراق النعناع الطازج؛</li>
<li>الزيتون؛</li>
<li>كوب من الشاي الساخن.</li>
</ul>
<p>إنها فطور شعبيّ بلا تكلّف، يُتقاسم مع الأصدقاء أو يؤكل في الطريق إلى العمل. لكنها تليق أيضًا بكل أوقات النهار.</p>
<h2>حشوات أخرى</h2>
<p>حول الزعتر نشأت عائلة كاملة من المناقيش. ستجدون في قائمتنا:</p>
<ul>
<li><strong>بالجبنة</strong>: طبقة من الجبن الذائب الذهبي لمحبّي الطعم الغني.</li>
<li><strong>مشكّلة جبنة وزعتر</strong>: نصفها زعتر ونصفها جبنة، أو الاثنان معًا. أفضل ما في العالمين.</li>
<li><strong>حرّة</strong>: حشوة متبّلة بالفلفل الحار والبهارات، مع الجبنة أو بدونها.</li>
<li><strong>كفتة</strong>: لحم مفروم متبّل لنسخة أكثر إشباعًا.</li>
<li><strong>لحم بعجين</strong>: القريبة باللحم، محشوّة بخليط من اللحم المفروم والبندورة والبصل.</li>
</ul>
<h2>لفتة مشاركة</h2>
<p>ما يجعل المنقوشة محبّبة إلى هذا الحدّ هو بساطتها. ثمنها في المتناول، وتحضيرها سريع، وهي تجمع الناس. في العائلات اللبنانية، من المألوف أن يُطلب كوم من المناقيش المتنوّعة لفطور عطلة نهاية الأسبوع، يأخذ منه كلٌّ من وسط المائدة.</p>
<p>ويمكنكم فعل الشيء نفسه عندنا: مناقيشنا تُطلب بالقطعة أو بالدزينة، لفطور متأخّر مع الأصدقاء أو لقاء عائلي.</p>
<h2>نصيحتنا</h2>
<p>إن كنتم تكتشفون المنقوشة للمرة الأولى، ابدأوا بمنقوشة الزعتر البسيطة مع شاي بالنعناع أو قهوة لبنانية. ثم عودوا لتجربة المشكّلة جبنة وزعتر. غالبًا ما تصبح هي العادة.</p>
```

</details>

<details><summary><code>bp-mezze-fr</code> (FR) L'art du mezzé : comment les Libanais partagent la table</summary>

| Field | Value |
|---|---|
| title | L'art du mezzé : comment les Libanais partagent la table |
| shortDescription | Hommos, taboulé, kebbé, feuilles de vigne… Le mezzé est bien plus qu'une entrée : c'est une façon de partager. Nos clés pour le composer. |
| metaTitle | L'art du mezzé libanais : partager la table \| Al Raouche Sousse |
| metaDescription | Découvrez le mezzé libanais : ses classiques froids et chauds, ses règles de partage et nos idées pour le composer chez Al Raouche, à Sousse. |

`description`:

```html
<p>Au Liban, on ne commande pas vraiment « une entrée ». On commande des mezzés : une ribambelle de petites assiettes posées au milieu de la table, dans lesquelles chacun pioche à son rythme. Plus qu'un menu, c'est une manière d'être ensemble.</p>
<h2>Le mezzé, une table qui se remplit</h2>
<p>Le principe est simple : plutôt qu'une assiette par personne, on partage plusieurs plats froids et chauds, servis presque en même temps. Les assiettes arrivent, se croisent, se passent de main en main. On goûte un peu de tout, on revient vers ce que l'on préfère, on commente. Le repas s'étire, la conversation aussi.</p>
<blockquote>Un mezzé réussi, c'est une table où l'on ne voit plus la nappe.</blockquote>
<h2>Les incontournables froids</h2>
<ul>
<li><strong>Hommos</strong> : la purée de pois chiches au tahini, lisse et citronnée, arrosée d'huile d'olive.</li>
<li><strong>Taboulé</strong> : au Liban, c'est avant tout une salade de persil finement ciselé, avec tomate, oignon, menthe, un peu de boulgour, du citron et de l'huile d'olive.</li>
<li><strong>Fattouche</strong> : une salade croquante de légumes frais, relevée de sumac et parsemée de morceaux de pain grillé.</li>
<li><strong>Feuilles de vigne (warak enab)</strong> : roulées à la main autour d'une farce de riz parfumée, servies fraîches au citron.</li>
</ul>
<h2>Les incontournables chauds</h2>
<ul>
<li><strong>Kebbé frite</strong> : une coque de boulgour et de viande, farcie de viande hachée et d'oignon, croustillante à l'extérieur.</li>
<li><strong>Rkakat</strong> : de fins rouleaux de pâte dorés, garnis de fromage ou de viande.</li>
<li><strong>Batata harra</strong> : des dés de pomme de terre sautés à l'ail, à la coriandre et au piment.</li>
<li><strong>Soupe de lentilles</strong> : douce et réconfortante, avec un trait de citron.</li>
</ul>
<h2>Les règles non écrites</h2>
<h3>Le pain sert de couverts</h3>
<p>Le pain libanais, fin et souple, accompagne tout. On en déchire un morceau pour attraper une cuillerée de hommos, envelopper une bouchée de salade ou saucer la dernière goutte d'huile. Il ne doit jamais manquer.</p>
<h3>On commande pour la table, pas pour soi</h3>
<p>Personne ne « choisit son plat ». On compose ensemble une sélection équilibrée : quelques purées, une ou deux salades, des bouchées chaudes. Et si une assiette se vide trop vite, on en recommande une.</p>
<h3>On prend son temps</h3>
<p>Le mezzé n'est pas une course. Il peut précéder des grillades, ou suffire à lui seul pour un repas complet. Il n'y a pas de bonne ou de mauvaise façon, seulement le plaisir de rester à table.</p>
<h2>Composer son mezzé chez Al Raouche</h2>
<p>Pour deux personnes, nous vous suggérons un hommos, un taboulé ou un fattouche, et une portion de kebbé ou de rkakat. Pour un groupe, ajoutez des feuilles de vigne, une batata harra et une salade mechouia, puis enchaînez avec un plateau de grillades à partager.</p>
<h2>Une tradition qui parle à Sousse</h2>
<p>Cette façon de manger ne surprendra pas les Tunisiens. Ici aussi, la table se partage, les salades se multiplient et le pain fait partie de chaque bouchée. Le mezzé libanais n'est finalement qu'un autre accent d'une même langue méditerranéenne : celle de la générosité.</p>
```

</details>

<details><summary><code>bp-mezze-en</code> (EN) The art of mezze: how the Lebanese share a table</summary>

| Field | Value |
|---|---|
| title | The art of mezze: how the Lebanese share a table |
| shortDescription | Hummus, tabbouleh, kibbeh, vine leaves… Mezze is much more than a starter: it is a way of sharing. Our keys to putting one together. |
| metaTitle | The art of Lebanese mezze: sharing the table \| Al Raouche Sousse |
| metaDescription | Discover Lebanese mezze: the cold and hot classics, the unwritten rules of sharing and our ideas for building one at Al Raouche in Sousse. |

`description`:

```html
<p>In Lebanon, you don't really order "a starter". You order mezze: a parade of small plates set in the middle of the table, from which everyone helps themselves at their own pace. More than a menu, it is a way of being together.</p>
<h2>Mezze: a table that fills up</h2>
<p>The idea is simple: instead of one plate per person, you share several cold and hot dishes served almost at the same time. Plates arrive, cross paths and pass from hand to hand. You taste a little of everything, go back to your favourites and talk about them. The meal stretches out, and so does the conversation.</p>
<blockquote>A successful mezze is a table where you can no longer see the tablecloth.</blockquote>
<h2>The cold essentials</h2>
<ul>
<li><strong>Hummus</strong>: chickpea purée with tahini, smooth and lemony, drizzled with olive oil.</li>
<li><strong>Tabbouleh</strong>: in Lebanon it is above all a parsley salad, finely chopped, with tomato, onion, mint, a little bulgur, lemon and olive oil.</li>
<li><strong>Fattoush</strong>: a crunchy salad of fresh vegetables, brightened with sumac and scattered with toasted bread.</li>
<li><strong>Vine leaves (warak enab)</strong>: hand-rolled around a fragrant rice filling and served cool with lemon.</li>
</ul>
<h2>The hot essentials</h2>
<ul>
<li><strong>Fried kibbeh</strong>: a shell of bulgur and meat, stuffed with minced meat and onion, crisp on the outside.</li>
<li><strong>Rkakat</strong>: thin golden pastry rolls filled with cheese or meat.</li>
<li><strong>Batata harra</strong>: diced potatoes sautéed with garlic, coriander and chilli.</li>
<li><strong>Lentil soup</strong>: gentle and comforting, with a squeeze of lemon.</li>
</ul>
<h2>The unwritten rules</h2>
<h3>Bread is your cutlery</h3>
<p>Thin, soft Lebanese bread goes with everything. Tear off a piece to scoop up hummus, wrap a bite of salad or mop up the last drop of oil. It should never run out.</p>
<h3>Order for the table, not for yourself</h3>
<p>Nobody "picks their dish". Together you put together a balanced spread: a few dips, one or two salads, some hot bites. And if a plate empties too quickly, you simply order another.</p>
<h3>Take your time</h3>
<p>Mezze is not a race. It can come before grilled meats, or be a full meal on its own. There is no right or wrong way, only the pleasure of lingering at the table.</p>
<h2>Building your mezze at Al Raouche</h2>
<p>For two, we suggest a hummus, a tabbouleh or fattoush, and a portion of kibbeh or rkakat. For a group, add vine leaves, batata harra and a mechouia salad, then follow with a grill platter to share.</p>
<h2>A tradition that speaks to Sousse</h2>
<p>This way of eating will not surprise anyone in Tunisia. Here too the table is shared, salads multiply and bread is part of every bite. Lebanese mezze is, in the end, just another accent of the same Mediterranean language: the language of generosity.</p>
```

</details>

<details><summary><code>bp-mezze-ar</code> (AR) فنّ المازة: كيف يتقاسم اللبنانيون المائدة</summary>

| Field | Value |
|---|---|
| title | فنّ المازة: كيف يتقاسم اللبنانيون المائدة |
| shortDescription | حمص، تبولة، كبة، ورق عنب… المازة أكثر من مقبّلات: إنها طريقة للمشاركة. إليكم مفاتيح تأليفها. |
| metaTitle | فنّ المازة اللبنانية: مشاركة المائدة \| الروشة سوسة |
| metaDescription | اكتشفوا المازة اللبنانية: أطباقها الباردة والساخنة، وقواعد المشاركة، وأفكارنا لتأليفها في مطعم الروشة بسوسة. |

`description`:

```html
<p>في لبنان، لا يُطلب «طبق مقبّلات» واحد. بل تُطلب المازة: سلسلة من الصحون الصغيرة توضع في وسط المائدة، يأخذ منها كلٌّ على مهله. إنها أكثر من قائمة طعام، إنها طريقة للاجتماع.</p>
<h2>المازة: مائدة تمتلئ</h2>
<p>الفكرة بسيطة: بدل صحن لكل شخص، يتقاسم الجميع عدة أطباق باردة وساخنة تُقدَّم في وقت واحد تقريبًا. تصل الصحون وتتقاطع وتنتقل من يد إلى يد. نتذوّق قليلًا من كل شيء، ونعود إلى ما نفضّله، ونتحدّث عنه. فتطول الجلسة ويطول معها الحديث.</p>
<blockquote>المازة الناجحة هي مائدة لا يعود يظهر فيها غطاء الطاولة.</blockquote>
<h2>الأطباق الباردة التي لا غنى عنها</h2>
<ul>
<li><strong>حمص</strong>: هريس الحمص بالطحينة، ناعم وبنكهة الليمون، يُسقى بزيت الزيتون.</li>
<li><strong>تبولة</strong>: في لبنان هي قبل كل شيء سلطة بقدونس مفروم ناعمًا، مع البندورة والبصل والنعناع وقليل من البرغل والليمون وزيت الزيتون.</li>
<li><strong>فتوش</strong>: سلطة مقرمشة من الخضار الطازجة، منكّهة بالسمّاق ومزيّنة بقطع الخبز المحمّص.</li>
<li><strong>ورق عنب</strong>: يُلفّ باليد حول حشوة أرز عطرة، ويُقدَّم باردًا مع الليمون.</li>
</ul>
<h2>الأطباق الساخنة التي لا غنى عنها</h2>
<ul>
<li><strong>كبة مقلية</strong>: قشرة من البرغل واللحم محشوّة باللحم المفروم والبصل، مقرمشة من الخارج.</li>
<li><strong>رقاقات</strong>: لفائف عجين رقيقة ذهبية، محشوّة بالجبنة أو باللحم.</li>
<li><strong>بطاطا حرّة</strong>: مكعبات بطاطا مقلية مع الثوم والكزبرة والفلفل الحار.</li>
<li><strong>شوربة عدس</strong>: لطيفة ودافئة، مع رشّة ليمون.</li>
</ul>
<h2>القواعد غير المكتوبة</h2>
<h3>الخبز هو أدوات الطعام</h3>
<p>الخبز اللبناني الرقيق الطريّ يرافق كل شيء. نقطع منه قطعة لنغرف بها الحمص، أو نلفّ بها لقمة سلطة، أو نمسح بها آخر قطرة زيت. ولا يجوز أن ينفد أبدًا.</p>
<h3>نطلب للمائدة لا لأنفسنا</h3>
<p>لا أحد «يختار طبقه». نؤلّف معًا تشكيلة متوازنة: بعض المغموسات، وسلطة أو اثنتان، وبعض اللقيمات الساخنة. وإن فرغ صحن بسرعة، نطلب غيره.</p>
<h3>نأخذ وقتنا</h3>
<p>المازة ليست سباقًا. يمكن أن تسبق المشاوي، أو أن تكون وجبة كاملة بحدّ ذاتها. لا توجد طريقة صحيحة وأخرى خاطئة، بل متعة البقاء حول المائدة فقط.</p>
<h2>كيف تؤلّفون مازتكم في الروشة</h2>
<p>لشخصين، نقترح صحن حمص، وتبولة أو فتوش، وحصة من الكبة أو الرقاقات. ولمجموعة، أضيفوا ورق العنب والبطاطا الحرّة والسلطة المشوية، ثم أكملوا بصينية مشاوي للمشاركة.</p>
<h2>تقليد قريب من سوسة</h2>
<p>طريقة الأكل هذه لن تفاجئ التونسيين. فهنا أيضًا تُتقاسم المائدة، وتتعدّد السلطات، ويكون الخبز جزءًا من كل لقمة. المازة اللبنانية في النهاية ليست سوى لهجة أخرى للغة متوسطية واحدة: لغة الكرم.</p>
```

</details>

<details><summary><code>bp-raouche-fr</code> (FR) De Raouché à Sousse : l'histoire de notre nom</summary>

| Field | Value |
|---|---|
| title | De Raouché à Sousse : l'histoire de notre nom |
| shortDescription | Pourquoi « Al Raouche » ? Des rochers de la corniche de Beyrouth aux rivages de Sousse, le récit d'un nom qui relie deux bords de la Méditerranée. |
| metaTitle | De Raouché à Sousse : pourquoi Al Raouche ? \| Restaurant libanais |
| metaDescription | Raouché, la corniche de Beyrouth et sa Grotte aux Pigeons, a inspiré le nom de notre restaurant libanais à Sousse. Découvrez pourquoi. |

`description`:

```html
<p>On nous pose souvent la question : pourquoi « Al Raouche » ? Pour qui connaît Beyrouth, le nom évoque immédiatement une image. Pour les autres, voici l'histoire d'un lieu, et de la raison pour laquelle il nous a semblé naturel de l'emmener jusqu'à Sousse.</p>
<h2>Raouché, la corniche de Beyrouth</h2>
<p>Raouché est un quartier de l'ouest de Beyrouth, posé au bord de la Méditerranée. Il est célèbre pour ses deux grands rochers qui se dressent dans la mer, à quelques dizaines de mètres de la falaise : la <strong>Grotte aux Pigeons</strong>, ou <em>Sakhret el-Raouché</em>. Sculptés par les vagues, percés d'une arche naturelle, ils sont devenus l'un des symboles les plus photographiés du Liban.</p>
<p>Tout autour, la corniche longe la mer. On y vient pour marcher, courir, pêcher, s'asseoir sur un muret face au coucher du soleil, ou simplement regarder les rochers changer de couleur au fil de la journée.</p>
<h2>Un lieu de promenade… et de gourmandise</h2>
<p>La corniche, c'est aussi une ambiance. Les familles s'y promènent le soir, les amis s'y retrouvent, et l'on y grignote volontiers en marchant : un sandwich, une galette, un café, des graines grillées. Les cafés et les restaurants avec vue sur les rochers accueillent ceux qui veulent prolonger le moment autour de quelques mezzés.</p>
<blockquote>Raouché, c'est la mer, le vent salé, et une table jamais très loin.</blockquote>
<h2>De la Méditerranée à la Méditerranée</h2>
<p>Sousse, elle aussi, vit face à la mer. Sa corniche, ses plages, ses soirées d'été où l'on sort marcher au frais rappellent étrangement l'atmosphère du front de mer beyrouthin. Les deux villes partagent le même horizon bleu, le même goût pour l'huile d'olive, les herbes et le pain, et la même habitude de manger en bonne compagnie.</p>
<p>Donner ce nom au restaurant, c'était une façon de relier ces deux rivages. De dire qu'entre le Liban et la Tunisie, il n'y a finalement qu'une mer, et beaucoup de choses en commun.</p>
<h2>Ce que le nom représente pour nous</h2>
<p>Plus qu'une référence géographique, Al Raouche résume ce que nous voulons offrir :</p>
<ul>
<li><strong>Une cuisine libanaise sincère</strong> : hommos, man'ouchés, shawarma, grillades, préparés selon les recettes classiques.</li>
<li><strong>Une ambiance détendue</strong>, comme une soirée sur la corniche, où l'on vient seul, à deux ou en famille.</li>
<li><strong>Le goût du partage</strong>, celui des plateaux que l'on pose au milieu de la table.</li>
<li><strong>Une porte vers le Liban</strong> pour ceux qui le connaissent déjà, et pour ceux qui le découvrent.</li>
</ul>
<h2>Le Sandwich Raoucha, un clin d'œil</h2>
<p>Sur notre carte, deux spécialités portent le nom de la maison : le <strong>Sandwich Raoucha</strong> et le <strong>Plateau Familial Spécial Roucha</strong>. Une manière de signer notre cuisine, et de rappeler à chaque commande d'où vient l'inspiration.</p>
<h2>Venez voir par vous-même</h2>
<p>Nous ne pouvons pas vous offrir la vue sur la Grotte aux Pigeons. Mais nous pouvons vous offrir un peu de son esprit : le parfum du pain chaud, des grillades et du za'atar, à deux pas de la Méditerranée, rue des Palmiers à Sousse. Bienvenue chez Al Raouche.</p>
```

</details>

<details><summary><code>bp-raouche-en</code> (EN) From Raouché to Sousse: the story behind our name</summary>

| Field | Value |
|---|---|
| title | From Raouché to Sousse: the story behind our name |
| shortDescription | Why "Al Raouche"? From the rocks of Beirut's seafront to the shores of Sousse, the story of a name that links two sides of the Mediterranean. |
| metaTitle | From Raouché to Sousse: why Al Raouche? \| Lebanese restaurant |
| metaDescription | Raouché, Beirut's seafront and its Pigeon Rocks, inspired the name of our Lebanese restaurant in Sousse. Find out why. |

`description`:

```html
<p>People often ask us: why "Al Raouche"? For anyone who knows Beirut, the name instantly brings an image to mind. For everyone else, here is the story of a place, and why it felt natural to bring it all the way to Sousse.</p>
<h2>Raouché, Beirut's seafront</h2>
<p>Raouché is a neighbourhood in west Beirut, set right on the Mediterranean. It is famous for two great rocks rising out of the sea a short distance from the cliffs: the <strong>Pigeon Rocks</strong>, or <em>Sakhret el-Raouché</em>. Carved by the waves and pierced by a natural arch, they have become one of the most photographed symbols of Lebanon.</p>
<p>All around, the corniche runs along the sea. People come to walk, jog, fish, sit on the low wall facing the sunset, or simply watch the rocks change colour through the day.</p>
<h2>A place for strolling… and snacking</h2>
<p>The corniche is also a mood. Families stroll there in the evening, friends meet up, and people happily snack as they walk: a sandwich, a flatbread, a coffee, some roasted seeds. Cafés and restaurants overlooking the rocks welcome those who want to make the moment last over a few mezze.</p>
<blockquote>Raouché means the sea, the salty breeze, and a table never far away.</blockquote>
<h2>From one Mediterranean shore to another</h2>
<p>Sousse, too, lives facing the sea. Its corniche, its beaches and its summer evenings when everyone heads out for a cool walk are strikingly reminiscent of Beirut's waterfront. The two cities share the same blue horizon, the same love of olive oil, herbs and bread, and the same habit of eating in good company.</p>
<p>Giving the restaurant this name was a way of linking these two shores. Of saying that between Lebanon and Tunisia there is, in the end, just one sea, and a great deal in common.</p>
<h2>What the name means to us</h2>
<p>More than a place name, Al Raouche sums up what we want to offer:</p>
<ul>
<li><strong>Honest Lebanese food</strong>: hummus, man'ouché, shawarma and grills, made to classic recipes.</li>
<li><strong>A relaxed atmosphere</strong>, like an evening on the corniche, whether you come alone, as a couple or with family.</li>
<li><strong>A love of sharing</strong>, the kind that comes with platters placed in the middle of the table.</li>
<li><strong>A doorway to Lebanon</strong> for those who already know it and those discovering it.</li>
</ul>
<h2>The Raoucha Sandwich, a nod to the name</h2>
<p>On our menu, two specialities carry the house name: the <strong>Raoucha Sandwich</strong> and the <strong>Roucha Special Family Platter</strong>. A way of signing our cooking, and of recalling with every order where the inspiration comes from.</p>
<h2>Come and see for yourself</h2>
<p>We can't offer you a view of the Pigeon Rocks. But we can offer a little of their spirit: the scent of warm bread, grilled meat and za'atar, a stone's throw from the Mediterranean, on Rue des Palmiers in Sousse. Welcome to Al Raouche.</p>
```

</details>

<details><summary><code>bp-raouche-ar</code> (AR) من الروشة إلى سوسة: حكاية اسمنا</summary>

| Field | Value |
|---|---|
| title | من الروشة إلى سوسة: حكاية اسمنا |
| shortDescription | لماذا «الروشة»؟ من صخرة كورنيش بيروت إلى شواطئ سوسة، حكاية اسم يصل بين ضفّتين من المتوسط. |
| metaTitle | من الروشة إلى سوسة: لماذا اسم الروشة؟ \| مطعم لبناني |
| metaDescription | صخرة الروشة وكورنيش بيروت ألهما اسم مطعمنا اللبناني في سوسة. اكتشفوا الحكاية. |

`description`:

```html
<p>كثيرًا ما يُطرح علينا السؤال: لماذا «الروشة»؟ من يعرف بيروت تخطر له صورة على الفور. أما للآخرين، فهذه حكاية مكان، والسبب الذي جعل حمله إلى سوسة أمرًا طبيعيًا.</p>
<h2>الروشة، كورنيش بيروت</h2>
<p>الروشة حيّ في غرب بيروت يطلّ مباشرة على البحر المتوسط. يشتهر بصخرتيه الكبيرتين اللتين ترتفعان من البحر على مسافة قصيرة من الجرف: <strong>صخرة الروشة</strong>، أو «صخرة الحمام» كما يسمّيها البعض. نحتتهما الأمواج وشقّت في إحداهما قوسًا طبيعيًا، فصارتا من أكثر رموز لبنان تصويرًا.</p>
<p>ومن حولهما يمتدّ الكورنيش بمحاذاة البحر. يأتيه الناس للمشي والركض وصيد السمك، أو للجلوس على السور في مواجهة الغروب، أو لمجرد مشاهدة الصخرة وهي تغيّر لونها مع ساعات النهار.</p>
<h2>مكان للنزهة… وللذّة الطعام</h2>
<p>الكورنيش أيضًا أجواء. تتنزّه فيه العائلات مساءً، ويلتقي فيه الأصدقاء، ويحلو فيه الأكل أثناء المشي: سندويش، منقوشة، قهوة، أو بزورات محمّصة. أما المقاهي والمطاعم المطلّة على الصخرة فتستقبل من يريد إطالة اللحظة حول بعض أطباق المازة.</p>
<blockquote>الروشة تعني البحر، والنسيم المالح، ومائدة ليست بعيدة أبدًا.</blockquote>
<h2>من ضفّة متوسطية إلى أخرى</h2>
<p>سوسة أيضًا تعيش في مواجهة البحر. كورنيشها وشواطئها وأمسياتها الصيفية التي يخرج فيها الجميع للتنزّه في النسيم تذكّر بشكل لافت بواجهة بيروت البحرية. المدينتان تتقاسمان الأفق الأزرق نفسه، وحبّ زيت الزيتون والأعشاب والخبز نفسه، وعادة الأكل في صحبة طيبة نفسها.</p>
<p>تسمية المطعم بهذا الاسم كانت طريقة لوصل هاتين الضفّتين، وللقول إن بين لبنان وتونس بحرًا واحدًا في النهاية، وأشياء كثيرة مشتركة.</p>
<h2>ماذا يعني الاسم لنا</h2>
<p>أكثر من مجرّد إشارة جغرافية، يختصر اسم الروشة ما نريد أن نقدّمه:</p>
<ul>
<li><strong>مطبخ لبناني صادق</strong>: حمص، مناقيش، شاورما ومشاوي، محضّرة وفق الوصفات الكلاسيكية.</li>
<li><strong>أجواء مريحة</strong> كأمسية على الكورنيش، سواء جئتم وحدكم أو مع شريك أو مع العائلة.</li>
<li><strong>حبّ المشاركة</strong>، كتلك الصواني التي توضع في وسط المائدة.</li>
<li><strong>باب إلى لبنان</strong> لمن يعرفه ولمن يكتشفه للمرة الأولى.</li>
</ul>
<h2>سندويش الروشة، تحيّة للاسم</h2>
<p>في قائمتنا طبقان يحملان اسم البيت: <strong>سندويش الروشة</strong> و<strong>الصينية العائلية الخاصة بالروشة</strong>. طريقة لنوقّع بها مطبخنا، ولنتذكّر مع كل طلب من أين يأتي الإلهام.</p>
<h2>تعالوا وشاهدوا بأنفسكم</h2>
<p>لا نستطيع أن نقدّم لكم إطلالة على صخرة الروشة، لكننا نستطيع أن نقدّم لكم شيئًا من روحها: رائحة الخبز الساخن والمشاوي والزعتر، على بعد خطوات من المتوسط، في نهج النخيل بسوسة. أهلًا وسهلًا بكم في الروشة.</p>
```

</details>

## 12. Checklist

- [ ] Restaurant confirms: phone, map pin (latitude/longitude), e-mail, opening hours, coupon codes, dish descriptions
- [ ] Establishment fields (section 1), logo uploaded to S3
- [ ] Opening hours (section 2)
- [ ] Category names and descriptions (section 3)
- [ ] English dish names (section 4)
- [ ] Arabic names: errors and duplicates (sections 5.1, 5.2); wording (5.3) if the restaurant agrees
- [ ] Dish descriptions, `sortIndex`, French texts copied to `Article` (section 6)
- [ ] Delivery article translations (section 7)
- [ ] Promotions (section 8)
- [ ] Tags and article tags (section 9)
- [ ] Coupon codes (section 10)
- [ ] Blog categories, posts, related dishes (section 11)

## Not data: gateway behaviour to know

- **Hidden from anonymous readers:** `WorkingHour`, `BlogPost`, `BlogPostCategory`, `Tag` and `vouchers` answer "permission denied" without a token. The website will read them on the server with `SYS_TOKEN`, as the Vea Cerrera site does. Opening them to `anon` in the database is the alternative.
- **Coupons and orders:** `placeOrder` recalculates prices and article discounts, but has no coupon argument. A coupon entered on the site can only travel in the order's `metadata` or `clientNote` until the gateway applies `vouchers` itself.
