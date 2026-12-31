import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { BrowserRouter } from 'react-router-dom';
import rootReducer from './store/rootReducer';
import { getAuthInitialState } from './store/auth.reducer';
import App from './components/App';
import './index.css';

const store = configureStore({
  reducer: rootReducer,
  preloadedState: {
    auth: getAuthInitialState(),
  },
});

const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
