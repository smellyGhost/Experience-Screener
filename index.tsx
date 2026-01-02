import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './src/App';

const container = document.querySelector('app-root');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

// AI Studio always uses an `index.tsx` file for all project types.
