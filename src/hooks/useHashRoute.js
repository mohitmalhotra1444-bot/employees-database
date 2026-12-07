import { useEffect, useState } from 'react';
import { DEFAULT_ROUTE, ROUTES } from '../constants';

function readRouteFromHash() {
  const id = window.location.hash.replace(/^#\/?/, '').trim();
  return ROUTES.some((route) => route.id === id) ? id : DEFAULT_ROUTE;
}

// Returns the active route id ("dashboard", "records", "add" or "reports").
export function useHashRoute() {
  const [route, setRoute] = useState(readRouteFromHash);

  useEffect(() => {
    function handleHashChange() {
      setRoute(readRouteFromHash());
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return route;
}
