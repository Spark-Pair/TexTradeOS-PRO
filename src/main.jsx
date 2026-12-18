import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations
      .filter(({ active, installing, waiting }) => [active, installing, waiting].some((worker) => worker?.scriptURL.includes('/sw.js')))
      .forEach((registration) => registration.unregister())
  }).catch(() => {})
}

if ('caches' in window) {
  window.caches.keys().then((keys) => Promise.all(
    keys.filter((key) => /^(workbox-(precache|runtime)-|textradeos-static-assets)/.test(key)).map((key) => window.caches.delete(key)),
  )).catch(() => {})
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
