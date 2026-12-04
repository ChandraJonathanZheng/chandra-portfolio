import './PageState.css';

export function PageState({ status, onRetry }) {
  const isLoading = status === 'loading';
  return (
    <main className="page-state container">
      <p className="page-state__label">Portfolio</p>
      <h1>{isLoading ? 'A moment, please.' : 'The portfolio couldn’t load.'}</h1>
      <p role={isLoading ? 'status' : 'alert'}>
        {isLoading ? 'Loading the latest work.' : 'Please check your connection and try again.'}
      </p>
      {!isLoading && <button type="button" onClick={onRetry}>Try again</button>}
    </main>
  );
}
