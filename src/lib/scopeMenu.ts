import type {Shortcut} from './MicroscopeApplications.js'

// The initial HTML only carries the two public shortcuts, never the full list of products.
export const scopeMenu:Shortcut[] = JSON.parse(document.getElementById('scope-menu')?.textContent || '[]')
