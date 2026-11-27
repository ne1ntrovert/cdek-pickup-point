import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { createJsonRegistrySource } from './registry'
import { failFirstAttempt } from './registry/failFirstAttempt'
import './styles.css'

const jsonSource = createJsonRegistrySource(`${import.meta.env.BASE_URL}data/pickup-points.json`)
const simulateFailure = new URLSearchParams(window.location.search).has('fail')
const source = simulateFailure ? failFirstAttempt(jsonSource) : jsonSource

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App source={source} />
  </StrictMode>,
)
