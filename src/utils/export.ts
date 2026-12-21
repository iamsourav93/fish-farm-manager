function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportRowsAsPrintableHTML(
  title: string,
  headers: string[],
  rows: (string | number)[][]
): void {
  const headCells = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
  const bodyRows = rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${escapeHtml(String(cell ?? '-'))}</td>`).join('')}</tr>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  body { font-family: Arial, sans-serif; margin: 24px; color: #13221f; }
  h2 { color: #0e2a26; margin-bottom: 4px; }
  p { color: #586d67; font-size: 12px; margin-bottom: 16px; }
  table { border-collapse: collapse; width: 100%; font-size: 12px; }
  th, td { border: 1px solid #d5deda; padding: 8px 10px; text-align: left; }
  th { background-color: #0e2a26; color: #ffffff; font-weight: 600; }
  tr:nth-child(even) { background-color: #f3f6f4; }
</style>
</head>
<body>
  <h2>${escapeHtml(title.replaceAll('_', ' '))}</h2>
  <p>Generated on: ${escapeHtml(new Date().toLocaleString())}</p>
  <table>
    <thead><tr>${headCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
  </table>
</body>
</html>`;

  triggerDownload(html, `${title}.html`, 'text/html;charset=utf-8');
}

export function exportRowsAsExcel(
  title: string,
  headers: string[],
  rows: (string | number)[][]
): void {
  const headCells = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
  const bodyRows = rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${escapeHtml(String(cell ?? ''))}</td>`).join('')}</tr>`
    )
    .join('');

  const html = `<html><head><meta charset="utf-8" /></head><body><table><thead><tr>${headCells}</tr></thead><tbody>${bodyRows}</tbody></table></body></html>`;
  triggerDownload(html, `${title}.xls`, 'application/vnd.ms-excel');
}
