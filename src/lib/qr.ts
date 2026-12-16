import { env } from '@/config/env';

export const publicProductUrl = (token: string) => `${env.publicBaseUrl || window.location.origin}/p/${token}`;

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

interface PrintOptions {
  dataUrl: string;
  title: string;
  subtitle: string;
  caption: string;
  lang: 'en' | 'ar';
}

/** Prints a clean label (QR + product + farm) through a hidden iframe. */
export function printQrLabel({ dataUrl, title, subtitle, caption, lang }: PrintOptions) {
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument;
  const win = iframe.contentWindow;
  if (!doc || !win) return;

  doc.open();
  doc.write(`<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>body{font-family:system-ui,'Segoe UI',Tahoma,sans-serif;text-align:center;margin:0;padding:24mm 12mm;color:#3b2a1a}
img{width:70mm;height:70mm}h1{font-size:18pt;margin:6mm 0 1mm}p{margin:0;font-size:11pt;color:#7a6a55}</style></head>
<body><img src="${dataUrl}" alt=""><h1>${esc(title)}</h1><p>${esc(subtitle)}</p><p style="margin-top:4mm">${esc(caption)}</p></body></html>`);
  doc.close();

  const img = doc.querySelector('img');
  const go = () => {
    win.onafterprint = () => iframe.remove();
    win.focus();
    win.print();
    setTimeout(() => iframe.remove(), 60_000);
  };
  if (!img || img.complete) go();
  else img.onload = go;
}
