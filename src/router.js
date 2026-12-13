import { useSyncExternalStore } from 'react';

// Pages with their own address. server.js serves the site for the same paths.
const pages = ['/', '/login', '/signup'];
const changeEvent = 'cloudpath:navigate';

function currentPage() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  return pages.includes(path) ? path : '/';
}

function subscribe(onChange) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(changeEvent, onChange);
  };
}

export const usePage = () => useSyncExternalStore(subscribe, currentPage);

export function navigate(to, { replace = false } = {}) {
  window.history[replace ? 'replaceState' : 'pushState'](null, '', to);
  window.scrollTo(0, 0);
  window.dispatchEvent(new Event(changeEvent));
}
