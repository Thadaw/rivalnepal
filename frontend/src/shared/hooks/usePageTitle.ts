import { useEffect } from "react";

/** Sets the page title; no-op while `title` is undefined (route manages its own). */
export function usePageTitle(title: string | undefined) {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
}
