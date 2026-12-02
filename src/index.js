import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
  const worker = `${process.env.PUBLIC_URL}/service-worker.js`;
  navigator.serviceWorker.register(worker).catch(() => {
    console.warn('Offline access is unavailable: the app shell could not be installed.');
  });
}
