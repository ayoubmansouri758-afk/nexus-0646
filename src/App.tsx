import { lazy } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/shell/AppShell';

// Route-level code splitting. The landing ships first; everything else loads on demand.
const Landing = lazy(() => import('./pages/Landing'));
const Museum = lazy(() => import('./pages/Museum'));
const Room = lazy(() => import('./pages/Room'));
const Challenge = lazy(() => import('./pages/Challenge'));
const About = lazy(() => import('./pages/About'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Landing />} />
          <Route path="musee" element={<Museum />} />
          <Route path="musee/:year" element={<Museum />} />
          <Route path="salle/:roomId" element={<Room />} />
          <Route path="defi/:challengeId" element={<Challenge />} />
          <Route path="a-propos" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
