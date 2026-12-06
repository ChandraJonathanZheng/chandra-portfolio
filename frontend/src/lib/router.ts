import { createElement, useSyncExternalStore, type ComponentProps, type MouseEvent } from "react";

const EVENT = "app:navigate";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function usePath() {
  return useSyncExternalStore(subscribe, () => window.location.pathname);
}

export function scrollToHash(hash: string) {
  const target = hash ? document.getElementById(hash.slice(1)) : null;
  if (target) target.scrollIntoView();
  else window.scrollTo(0, 0);
}

export function navigate(to: string) {
  const url = new URL(to, window.location.href);
  window.history.pushState(null, "", url);
  window.dispatchEvent(new Event(EVENT));
  requestAnimationFrame(() => scrollToHash(url.hash));
}

/** An <a> that changes pages without a reload. Modified clicks (new tab, etc.) behave as usual. */
export function Link({ href, onClick, ...props }: ComponentProps<"a"> & { href: string }) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || props.target) return;
    e.preventDefault();
    navigate(href);
  };
  return createElement("a", { href, onClick: handleClick, ...props });
}
