import { Logger, Loggable } from '../dist/index.js';
import * as allPalettes from '../dist/palettes/index.js';

// Log display functionality
let originalConsoleLog: typeof console.log;
let logOutputElement: HTMLElement | null = null;

function initializeLogDisplay() {
  logOutputElement = document.getElementById('logOutput');

  // Save original console.log
  originalConsoleLog = console.log;

  // Override console.log to also display in our log area
  console.log = function(...args: any[]) {
    // Call original console.log
    originalConsoleLog.apply(console, args);

    // Display in our log area
    if (logOutputElement) {
      const logLine = document.createElement('div');
      logLine.className = 'log-line';

      // Handle styled console.log calls (%c format)
      if (args.length >= 2 && typeof args[0] === 'string' && args[0].includes('%c')) {
        const formatString = args[0];
        const styleArg = args[1];
        const contentArgs = args.slice(2);

        // Parse the format string and apply styles
        const parts = formatString.split('%c');
        let result = parts[0] || '';

        if (parts.length > 1 && styleArg) {
          const styledSpan = document.createElement('span');
          styledSpan.textContent = parts[1] || '';
          applyConsoleStyle(styledSpan, styleArg);
          logLine.appendChild(document.createTextNode(result));
          logLine.appendChild(styledSpan);
          result = '';
        }

        // Add remaining content
        for (let i = 2; i < parts.length; i++) {
          if (parts[i]) {
            logLine.appendChild(document.createTextNode(parts[i]));
          }
        }

        // Add remaining arguments
        contentArgs.forEach((arg, index) => {
          if (index > 0 || parts.length > 2) {
            logLine.appendChild(document.createTextNode(' '));
          }
          logLine.appendChild(document.createTextNode(formatValue(arg)));
        });
      } else {
        // Regular console.log call
        logLine.textContent = args.map(formatValue).join(' ');
      }

      logOutputElement.appendChild(logLine);
      logOutputElement.scrollTop = logOutputElement.scrollHeight;
    }
  };
}

function applyConsoleStyle(element: HTMLElement, styleString: string) {
  const styles = styleString.split(';').map(s => s.trim()).filter(s => s);
  styles.forEach(style => {
    const [property, value] = style.split(':').map(s => s.trim());
    if (property && value) {
      element.style.setProperty(property, value);
    }
  });
  // Add margin-right to space the banner from the text
  element.style.marginRight = '8px';
}

function formatValue(value: any): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

function clearLogs() {
  if (logOutputElement) {
    logOutputElement.innerHTML = '';
  }
}

class Particle implements Loggable {
  constructor(private id: number, private mass: number) {}

  toLogData() {
    return { id: this.id, mass: this.mass };
  }
}

// Configure pattern-based defaults
Logger.setDefaults([
  { pattern: /^Boot/i, options: { palette: allPalettes.purplePalette } },
  { pattern: /^Utils/i, options: { palette: allPalettes.greenPalette } },
  { pattern: /^API/i, options: { palette: allPalettes.redPalette } },
  { pattern: /^UI/i, options: { palette: allPalettes.bluePalette } },
]);

// Loggers - now using dynamic defaults (no need to pass palette explicitly for most)
const bootLogger = new Logger('Boot');
const utilsLogger = new Logger('Utils');
const apiLogger = new Logger('API');
const uiLogger = new Logger('UI');
const backgroundUiLogger = new Logger('UI', { palette: allPalettes.tealPalette }); // Override with explicit option

let simulateInterval: any = null;

// Palette data for demo generation - dynamically generated from all available palettes
const paletteNameMap: Record<string, string> = {
  defaultPalette: 'Default',
  bluePalette: 'Blue',
  grayPalette: 'Gray',
  greenPalette: 'Green',
  orangePalette: 'Orange',
  purplePalette: 'Purple',
  redPalette: 'Red',
  tealPalette: 'Teal',
  yellowPalette: 'Yellow',
};

const palettes = Object.entries(allPalettes)
  .filter(([key]) => key.endsWith('Palette'))
  .map(([key, palette]) => ({
    name: paletteNameMap[key] || key.replace('Palette', ''),
    palette: palette as any
  }));

// Function to generate palette preview HTML
function generatePaletteHTML(paletteData: typeof palettes[0]) {
  const { name, palette } = paletteData;
  const levels = ['log', 'debug', 'info', 'warn', 'error'] as const;

  const items = levels.map(level => {
    const style = palette[level];
    const background = style.background || 'transparent';
    const color = style.color || 'inherit';
    const fontWeight = style.fontWeight === 'bold' ? 'font-weight: bold;' : '';
    return `<span class="palette-item" style="background: ${background}; color: ${color}; ${fontWeight}">${level.toUpperCase()}</span>`;
  }).join('');

  return `
    <div class="palette-card">
      <div class="palette-name">${name}</div>
      <div class="palette-preview">
        ${items}
      </div>
    </div>
  `;
}

// Function to populate palettes
function populatePalettes() {
  bootLogger.debug('Generating palette previews', { paletteCount: palettes.length });
  const container = document.getElementById('palettesContainer');
  if (container) {
    container.innerHTML = palettes.map(generatePaletteHTML).join('');
  }
  bootLogger.info('Palette previews generated successfully');
}

// Simulation functions
function simulateUtils() {
  const operations = ['parseData', 'validateInput', 'formatOutput'];
  const op = operations[Math.floor(Math.random() * operations.length)];
  utilsLogger.info(`Performing ${op}`, { duration: Math.random() * 100 });
}

function simulateApi() {
  const endpoints = ['/users', '/posts', '/comments'];
  const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
  const status = Math.random() > 0.1 ? 200 : 500;
  if (status === 200) {
    apiLogger.info(`GET ${endpoint}`, { status, responseTime: Math.random() * 500 });
  } else {
    apiLogger.error(`GET ${endpoint} failed`, { status, error: 'Internal Server Error' });
  }
}

function simulateUi() {
  const actions = ['buttonClick', 'formSubmit', 'pageLoad'];
  const action = actions[Math.floor(Math.random() * actions.length)];
  uiLogger.debug(`User ${action}`, { element: `btn-${Math.floor(Math.random() * 10)}` });
}

// Exported functions
export function logUtilsDebug() {
  utilsLogger.debug('Debug in utils', { stack: 'some stack' });
}

export function logUtilsInfo() {
  utilsLogger.info('Info in utils', new Date());
}

export function logUtilsWarn() {
  utilsLogger.warn('Warning in utils', { issue: 'deprecated function' });
}

export function logUtilsError() {
  utilsLogger.error('Error in utils', { error: 'NullPointerException' });
}

export function logUtilsLog() {
  utilsLogger.log('General log in utils', { data: 'some value' });
}

export function logApiDebug() {
  apiLogger.debug('API debug', { headers: { 'content-type': 'application/json' } });
}

export function logApiInfo() {
  apiLogger.info('API call completed', { data: { items: 5 } });
}

export function logApiWarn() {
  apiLogger.warn('API rate limit approaching', { remaining: 5 });
}

export function logApiError() {
  apiLogger.error('API request failed', { status: 500, message: 'Internal Server Error' });
}

export function logApiLog() {
  apiLogger.log('API request initiated', { method: 'GET', endpoint: '/api/data' });
}

export function logUiDebug() {
  uiLogger.debug('UI interaction', { x: 100, y: 200 });
}

export function logUiInfo() {
  uiLogger.info('UI event', { event: 'click', target: 'submit-btn' });
}

export function logUiWarn() {
  uiLogger.warn('UI validation failed', { field: 'email', reason: 'invalid format' });
}

export function logUiError() {
  uiLogger.error('UI crash', { component: 'Modal', error: 'Cannot read property of null' });
}

export function logUiLog() {
  uiLogger.log('UI component rendered', { component: 'Button', props: { variant: 'primary' } });
}

export function toggleSimulate() {
  if (simulateInterval) {
    clearInterval(simulateInterval);
    simulateInterval = null;
    const btn = document.getElementById('simulateBtn');
    if (btn) btn.textContent = 'Start Simulation';
    console.log('Simulation stopped');
  } else {
    simulateInterval = setInterval(() => {
      simulateUtils();
      simulateApi();
      simulateUi();
    }, 2000);
    const btn = document.getElementById('simulateBtn');
    if (btn) btn.textContent = 'Stop Simulation';
    console.log('Simulation started');
  }
}

// Time format button handlers
function setTimeFormat(format: 'hms' | 'iso' | 'millis' | 'none') {
  // Persist to localStorage
  localStorage.setItem('loggableTimeFormat', format);
  
  // Apply time format
  switch (format) {
    case 'hms':
      Logger.setTimeFunction(Logger.TM_HMS);
      break;
    case 'iso':
      Logger.setTimeFunction(Logger.TM_ISO);
      break;
    case 'millis':
      Logger.setTimeFunction(Logger.TM_MILLIS);
      break;
    case 'none':
      Logger.setTimeFunction(Logger.TM_NONE);
      break;
  }
  
  // Update button styles
  document.getElementById('tmHmsBtn')!.style.background = format === 'hms' ? '#27ae60' : '#3498db';
  document.getElementById('tmIsoBtn')!.style.background = format === 'iso' ? '#27ae60' : '#3498db';
  document.getElementById('tmMillisBtn')!.style.background = format === 'millis' ? '#27ae60' : '#3498db';
  document.getElementById('tmNoneBtn')!.style.background = format === 'none' ? '#27ae60' : '#3498db';
  
  bootLogger.info(`Time format changed to ${format.toUpperCase()}`);
}

// Load time format from localStorage
function loadTimeFormatPreference() {
  const savedFormat = localStorage.getItem('loggableTimeFormat') as 'hms' | 'iso' | 'millis' | 'none' | null;
  if (savedFormat) {
    setTimeFormat(savedFormat);
  } else {
    // Default to HMS
    setTimeFormat('hms');
  }
}

// Add event listeners
document.addEventListener('DOMContentLoaded', () => {
  populatePalettes();
  loadTimeFormatPreference();
  bootLogger.info('Site startup complete', { palettesGenerated: palettes.length, timestamp: new Date() });
  
  // Add background UI event listeners
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    backgroundUiLogger.debug('User click detected', { 
      element: target.tagName.toLowerCase(),
      id: target.id || 'no-id',
      className: target.className || 'no-class'
    });
  });
  
  // Time format buttons
  document.getElementById('tmHmsBtn')?.addEventListener('click', () => setTimeFormat('hms'));
  document.getElementById('tmIsoBtn')?.addEventListener('click', () => setTimeFormat('iso'));
  document.getElementById('tmMillisBtn')?.addEventListener('click', () => setTimeFormat('millis'));
  document.getElementById('tmNoneBtn')?.addEventListener('click', () => setTimeFormat('none'));
  
  document.getElementById('simulateBtn')?.addEventListener('click', toggleSimulate);
  document.getElementById('utilsLogBtn')?.addEventListener('click', logUtilsLog);
  document.getElementById('utilsDebugBtn')?.addEventListener('click', logUtilsDebug);
  document.getElementById('utilsInfoBtn')?.addEventListener('click', logUtilsInfo);
  document.getElementById('utilsWarnBtn')?.addEventListener('click', logUtilsWarn);
  document.getElementById('utilsErrorBtn')?.addEventListener('click', logUtilsError);
  document.getElementById('apiLogBtn')?.addEventListener('click', logApiLog);
  document.getElementById('apiDebugBtn')?.addEventListener('click', logApiDebug);
  document.getElementById('apiInfoBtn')?.addEventListener('click', logApiInfo);
  document.getElementById('apiWarnBtn')?.addEventListener('click', logApiWarn);
  document.getElementById('apiErrorBtn')?.addEventListener('click', logApiError);
  document.getElementById('uiLogBtn')?.addEventListener('click', logUiLog);
  document.getElementById('uiDebugBtn')?.addEventListener('click', logUiDebug);
  document.getElementById('uiInfoBtn')?.addEventListener('click', logUiInfo);
  document.getElementById('uiWarnBtn')?.addEventListener('click', logUiWarn);
  document.getElementById('uiErrorBtn')?.addEventListener('click', logUiError);
  document.getElementById('clearLogsBtn')?.addEventListener('click', clearLogs);

  // Initialize log display
  initializeLogDisplay();
});