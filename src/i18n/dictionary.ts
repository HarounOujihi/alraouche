import type { Locale } from "./config";
import { blog, type BlogMessages } from "./messages/blog";
import { cart, type CartMessages } from "./messages/cart";
import { common, type CommonMessages } from "./messages/common";
import { contact, type ContactMessages } from "./messages/contact";
import { home, type HomeMessages } from "./messages/home";
import { menu, type MenuMessages } from "./messages/menu";
import { story, type StoryMessages } from "./messages/story";

/** Subset serialized to Client Components (kept small: no long-form page copy). */
export interface ClientDictionary {
  common: CommonMessages;
  menu: MenuMessages;
  cart: CartMessages;
}

/** Full dictionary for Server Components. Each namespace file owns `{ fr, en, ar }`. */
export interface Dictionary extends ClientDictionary {
  home: HomeMessages;
  story: StoryMessages;
  blog: BlogMessages;
  contact: ContactMessages;
}

export function getClientDictionary(locale: Locale): ClientDictionary {
  return { common: common[locale], menu: menu[locale], cart: cart[locale] };
}

export function getDictionary(locale: Locale): Dictionary {
  return {
    ...getClientDictionary(locale),
    home: home[locale],
    story: story[locale],
    blog: blog[locale],
    contact: contact[locale],
  };
}
