/**
 * Supported Loggable loglevels.
 */
export type LogLevel = 'log' | 'debug' | 'info' | 'warn' | 'error';

/**
 * Use this to interface to have standardized logging from
 * your classes and types.
 */
export interface Loggable {
  toLogData(): Record<string, any>;
}


export type PaletteEntry = {
    color: string;       // foreground color for prefix/level
    background?: string; // optional background color
    fontWeight?: 'normal' | 'bold';
};

export type Palette = Record<LogLevel, PaletteEntry>;


export interface LoggerOptions {
    palette?: Palette;
}

export interface LoggerDefaultRule {
    pattern: RegExp;
    options: LoggerOptions;
}