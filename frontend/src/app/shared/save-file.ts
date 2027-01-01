/** Lets the browser download something that is already in memory. */
export function saveFile(content: Blob, name: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(content);
  link.download = name;
  link.click();
  // Not at once, because the download may not have started yet
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
