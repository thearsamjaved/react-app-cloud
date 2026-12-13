import React from 'react';
import { navigate } from './router.js';

export function Link({ to, ...props }) {
  function follow(event) {
    // Leave "open in new tab" and similar clicks to the browser.
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  }

  return <a href={to} onClick={follow} {...props} />;
}
