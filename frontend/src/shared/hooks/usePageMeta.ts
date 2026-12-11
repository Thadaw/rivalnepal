import { useEffect } from "react";

type PageMeta = {
  description?: string;
  image?: string;
  type?: string;
};

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

/**
 * Per-route meta: description, Open Graph fields and canonical URL.
 * Values are only written when provided, so the static tags in index.html
 * remain the fallback for routes that don't call this hook.
 */
export function usePageMeta({ description, image, type = "website" }: PageMeta) {
  useEffect(() => {
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}`;
    if (description) {
      upsertMeta("name", "description", description);
      upsertMeta("property", "og:description", description);
    }
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", url);
    if (image) upsertMeta("property", "og:image", image);
    upsertCanonical(url);
  }, [description, image, type]);
}
