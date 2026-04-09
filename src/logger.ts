import { Loggable, LogLevel, PaletteEntry, Palette, LoggerOptions, LoggerDefaultRule } from './types.js';
import { defaultPalette } from './palettes/default.js';

type TimeFunction = () => string;

export class Logger {
    private static defaultRules: LoggerDefaultRule[] = [];

    /**
     * Predefined time format constants for use with `setTimeFunction()`
     */
    static readonly TM_NONE: false = false;
    
    static readonly TM_HMS: TimeFunction = () => {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    };
    
    static readonly TM_ISO: TimeFunction = () => new Date().toISOString();
    
    static readonly TM_MILLIS: TimeFunction = () => {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        const millis = String(now.getMilliseconds()).padStart(3, '0');
        return `${hours}:${minutes}:${seconds}:${millis}`;
    };

    private static defaultTimeFunction: TimeFunction | false = Logger.TM_HMS;
    private static timeFunction: TimeFunction | false = Logger.defaultTimeFunction;

    /**
     * Set a custom time function for log timestamps.
     * Pass `false` to disable time logging entirely.
     * 
     * @example
     * // Use predefined formats
     * Logger.setTimeFunction(Logger.TM_HMS);      // HH:MM:SS (default)
     * Logger.setTimeFunction(Logger.TM_ISO);      // ISO 8601 format
     * Logger.setTimeFunction(Logger.TM_MILLIS);   // Unix milliseconds
     * Logger.setTimeFunction(Logger.TM_NONE);     // No timestamp
     * 
     * // Use custom time format
     * Logger.setTimeFunction(() => new Date().toLocaleTimeString());
     * 
     * // Reset to default
     * Logger.setTimeFunction();
     */
    static setTimeFunction(fn?: TimeFunction | false): void {
        if (fn === undefined) {
            Logger.timeFunction = Logger.defaultTimeFunction;
        } else {
            Logger.timeFunction = fn;
        }
    }

    /**
     * Set pattern-based default options for loggers.
     * Rules are checked in order, and the first matching pattern is applied.
     * Explicit options passed to the constructor override these defaults.
     * 
     * @example
     * Logger.setDefaults([
     *   { pattern: /^API/i, options: { palette: redPalette } },
     *   { pattern: /^UI/i, options: { palette: tealPalette } },
     *   { pattern: /^Utils/i, options: { palette: greenPalette } }
     * ]);
     * 
     * const apiLogger = new Logger('API_Service'); // auto-gets redPalette
     * const uiLogger = new Logger('UI_Events');   // auto-gets tealPalette
     */
    static setDefaults(rules: LoggerDefaultRule[]): void {
        Logger.defaultRules = rules;
    }

    /**
     * Get the default options for a logger tag by matching against registered patterns.
     * @param tag The logger tag to match
     * @returns Merged options from the first matching rule, or empty object if no match
     */
    private static getDefaultsForTag(tag: string): LoggerOptions {
        for (const rule of Logger.defaultRules) {
            if (rule.pattern.test(tag)) {
                return rule.options;
            }
        }
        return {};
    }

    private palette: Palette;
    private tag: string;

    constructor(tag: string, options?: LoggerOptions) {
        if (!tag) throw new Error('Logger must have a tag');
        this.tag = tag;
        
        // Get defaults from pattern matching, then override with explicit options
        const defaults = Logger.getDefaultsForTag(tag);
        const mergedPalette = {...defaultPalette, ...defaults.palette, ...options?.palette};
        this.palette = mergedPalette;
    }

    /**
     * Log a message at the specified level.
     * This is a convenience method that automatically determines the log level.
     * For internal use with the debug/info/warn/error methods.
     * 
     * @param level The log level
     * @param args Arguments to log (can include Loggable objects)
     */
    private _log(level: LogLevel, ...args: any[]) {
        const styleParts: string[] = [];

        const entry: PaletteEntry = this.palette[level];
        if (entry.color) styleParts.push(`color: ${entry.color}`);
        if (entry.background) styleParts.push(`background: ${entry.background}`);
        if (entry.fontWeight) styleParts.push(`font-weight: ${entry.fontWeight}`);

        const style = styleParts.join('; ');

        const output = args.map(arg =>
            arg && typeof arg === 'object' && 'toLogData' in arg
                ? (arg as Loggable).toLogData()
                : arg
        );

        // Build the prefix with time and log level
        const timePrefix = Logger.timeFunction ? `${Logger.timeFunction()} ` : '';
        const levelUpper = level.toUpperCase();
        const prefix = `${timePrefix}${levelUpper} [${this.tag}]`;

        console.log(`%c${prefix}`, style, ...output);
    }

    /**
     * Log a message at the 'log' level.
     * This is a convenience method that defaults to the 'log' level,
     * making it easy to use logger.log() without specifying a level.
     * @param args Arguments to log (message, objects, or data)
     */
    log(...args: any[]) {
        this._log('log', ...args);
    }

    debug(...args: any[]) {
        this._log('debug', ...args);
    }

    info(...args: any[]) {
        this._log('info', ...args);
    }

    warn(...args: any[]) {
        this._log('warn', ...args);
    }

    error(...args: any[]) {
        this._log('error', ...args);
    }
}