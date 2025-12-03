export interface ParsedPackage {
  packageName: string;
  filename: string;
}

export function parseCSV(content: string): ParsedPackage[] {
  const lines = content.split('\n').filter(line => line.trim());
  const packages: ParsedPackage[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const parts = line.split(',');
    if (parts.length >= 2) {
      const packageName = parts[0].trim();
      const filename = parts[1].trim();
      if (packageName && filename) {
        packages.push({ packageName, filename });
      }
    }
  }

  return packages;
}

export async function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
