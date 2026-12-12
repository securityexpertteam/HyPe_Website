import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { signOut } from './config/auth';
import './index.css';

if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
  signOut();
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
