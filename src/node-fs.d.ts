// Minimal typing for the one Node API used by tests (avoids adding @types/node): reading a project file.
declare module 'node:fs' {
  export function readFileSync(path: string, encoding: 'utf8'): string;
}
