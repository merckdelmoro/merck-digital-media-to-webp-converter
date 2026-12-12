// Media › Media to WebP, on WordPress' own React.
import { createRoot } from '@wordpress/element';
import { App } from './App';
import './admin.css';

const container = document.getElementById('mmwc-root');
if (container) createRoot(container).render(<App />);
