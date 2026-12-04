import type { MouseEvent } from 'react';

// The router uses the URL hash, so a plain href="#main" would change the route.
// This link moves focus to <main> instead.
export function SkipLink() {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const main = document.getElementById('main');
    main?.focus();
    main?.scrollIntoView();
  };
  return (
    <a className="skip-link" href="#main" onClick={onClick}>
      Aller au contenu principal
    </a>
  );
}
