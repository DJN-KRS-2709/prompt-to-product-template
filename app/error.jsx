'use client';
// Shown instead of a bare error page when something on the server fails, for example the database being down.
export default function ErrorPage({ reset }) {
  return (
    <main className="page prose">
      <p className="label">Something went wrong</p>
      <h1 className="title">This page didn&apos;t load</h1>
      <p className="lead">The app couldn&apos;t finish this page, often because it can&apos;t reach its database for a moment. Nothing you typed was sent.</p>
      <p><button className="btn brand" type="button" onClick={() => reset()}>Try again</button></p>
    </main>
  );
}
