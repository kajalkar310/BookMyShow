import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { setAuthTokenGetter } from '@workspace/api-client-react/src/custom-fetch'

setAuthTokenGetter(() => {
  return localStorage.getItem('bms_token');
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
