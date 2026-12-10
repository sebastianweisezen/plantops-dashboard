/** "1 asset", "3 assets". The plural defaults to the singular plus "s"; pass it for irregular words ("facility", "facilities"). */
export function countLabel(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
