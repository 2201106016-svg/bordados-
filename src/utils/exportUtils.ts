function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportCsv(filename: string, headers: string[], rows: Array<Array<string | number | null | undefined>>) {
  const escapeCell = (cell: string | number | null | undefined) => {
    const str = cell === null || cell === undefined ? '' : String(cell);
    const safe = str.replace(/"/g, '""');
    return `"${safe}"`;
  };

  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];

  // UTF-8 BOM for direct opening in Excel with Spanish accents
  const bom = '\uFEFF';
  const blob = new Blob([bom + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  triggerDownload(blob, filename);
}

export function exportJson(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  triggerDownload(blob, filename);
}

function sanitizePdfAscii(text: string): string {
  const map: Record<string, string> = {
    á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u', ñ: 'n',
    Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U', Ü: 'U', Ñ: 'N',
    '—': '-', '–': '-', '·': '-', '→': '->', '−': '-', '≈': '~',
    '¿': '?', '¡': '!', '“': '"', '”': '"', '’': "'", '‘': "'",
  };
  return text
    .split('')
    .map((ch) => map[ch] ?? (ch.charCodeAt(0) >= 32 && ch.charCodeAt(0) <= 126 ? ch : ' '))
    .join('')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(text: string, maxChars = 88): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

export function exportExecutivePdf(
  filename: string,
  title: string,
  metadataLines: string[],
  sections: Array<{ heading: string; lines: string[] }>
) {
  const allLines: Array<{ text: string; kind: 'title' | 'meta' | 'heading' | 'body' }> = [];
  allLines.push({ text: title, kind: 'title' });
  for (const m of metadataLines) {
    for (const wl of wrapLine(m, 92)) {
      allLines.push({ text: wl, kind: 'meta' });
    }
  }
  for (const sec of sections) {
    allLines.push({ text: '', kind: 'body' });
    allLines.push({ text: sec.heading, kind: 'heading' });
    for (const line of sec.lines) {
      for (const wl of wrapLine(line, 90)) {
        allLines.push({ text: wl, kind: 'body' });
      }
    }
  }

  // Paginate ~44 lines per page
  const linesPerPage = 44;
  const pages: Array<typeof allLines> = [];
  for (let i = 0; i < allLines.length; i += linesPerPage) {
    pages.push(allLines.slice(i, i + linesPerPage));
  }
  if (pages.length === 0) pages.push([]);

  // Build valid PDF 1.4 objects
  const objects: string[] = [];
  // 1: Catalog, 2: Pages, 3: Font Helvetica, 4: Font Helvetica-Bold
  const pageObjIds: number[] = [];
  let nextObjId = 5;

  const pageStreams: string[] = pages.map((pageLines) => {
    const cmds: string[] = ['BT'];
    let y = 755;
    for (const item of pageLines) {
      const safe = sanitizePdfAscii(item.text);
      if (item.kind === 'title') {
        cmds.push(`/F2 15 Tf 45 ${y} Td (${safe}) Tj`);
        y -= 22;
      } else if (item.kind === 'heading') {
        cmds.push(`/F2 11 Tf 45 ${y} Td (${safe}) Tj`);
        y -= 16;
      } else if (item.kind === 'meta') {
        cmds.push(`/F1 9 Tf 45 ${y} Td (${safe}) Tj`);
        y -= 13;
      } else {
        cmds.push(`/F1 10 Tf 45 ${y} Td (${safe}) Tj`);
        y -= 14;
      }
      cmds.push('ET BT');
    }
    cmds.push('ET');
    return cmds.join('\n');
  });

  const pageEntries: Array<{ pageId: number; contentId: number; stream: string }> = [];
  for (const stream of pageStreams) {
    const pageId = nextObjId++;
    const contentId = nextObjId++;
    pageObjIds.push(pageId);
    pageEntries.push({ pageId, contentId, stream });
  }

  objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>\nendobj\n`
  );
  objects.push(`3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`);
  objects.push(`4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`);

  for (const entry of pageEntries) {
    objects.push(
      `${entry.pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${entry.contentId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${entry.contentId} 0 obj\n<< /Length ${entry.stream.length} >>\nstream\n${entry.stream}\nendstream\nendobj\n`
    );
  }

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  triggerDownload(blob, filename);
}
