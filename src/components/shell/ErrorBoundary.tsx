import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="content-page error-page" role="alert">
        <p className="label">Incident dans les réserves</p>
        <h1 className="error-page__title">Cette salle n’a pas pu s’ouvrir.</h1>
        <p className="measure">Rechargez la page. Si le problème revient, repartez de l’accueil.</p>
        <div className="error-page__actions">
          <button type="button" className="btn-brass" onClick={() => window.location.reload()}>Recharger</button>
          <a className="link-draw" href="#/" onClick={() => this.setState({ error: null })}>Retour à l’accueil</a>
        </div>
      </div>
    );
  }
}
