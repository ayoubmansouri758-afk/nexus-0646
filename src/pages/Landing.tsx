import { Hero } from '../components/hero/Hero';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function Landing() {
  useDocumentTitle(null);
  return <Hero />;
}
