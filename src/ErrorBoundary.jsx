import React from "react";
export default class ErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="page-shell">
        <h1>This page could not be loaded</h1>
        <p>The information on this page was not in the expected format.</p>
        <button className="button-primary" onClick={() => location.reload()}>
          Reload page
        </button>
        <a className="editorial-link" href="/">
          Return home
        </a>
      </main>
    ) : (
      this.props.children
    );
  }
}
