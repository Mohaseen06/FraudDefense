import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { CustomCursor } from './components/shared/CustomCursor.jsx';
import { SmoothScroll } from './components/shared/SmoothScroll.jsx';
import './theme/theme.css';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SmoothScroll>
      <CustomCursor />
      <App />
    </SmoothScroll>
  </React.StrictMode>,
);
