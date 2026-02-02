import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { PrimeReactProvider } from 'primereact/api';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import './index.css';
import 'primeicons/primeicons.css';
import { MyDesignSystem } from '../primeReactStyle.js';
import { twMerge } from 'tailwind-merge';
import { Provider } from 'react-redux';
import store from './store/';
import { BrowserRouter } from 'react-router-dom';

ReactDOM.createRoot(document.getElementById('root')).render(
  // <React.StrictMode>
  <PrimeReactProvider
    value={{
      pt: MyDesignSystem,
      ptOptions: {
        mergeSections: true,
        mergeProps: true,
        classNameMergeFunction: twMerge,
      },
    }}
  >
    <BrowserRouter>
      <Provider store={store}>
        <App />
      </Provider>
    </BrowserRouter>
  </PrimeReactProvider>,
  // </React.StrictMode>,
);
