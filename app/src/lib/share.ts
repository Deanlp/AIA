import type { BadgeDef } from './badges.ts';
import { config } from '../config.ts';

export type ShareFormat = 'status' | 'linkedin';
const SIZES: Record<ShareFormat, [number, number]> = { status: [1080, 1920], linkedin: [1200, 627] };

function css(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Renders an achievement as a PNG: 1080x1920 (WhatsApp status) or 1200x627 (LinkedIn). */
export async function renderAchievementPng(badge: BadgeDef, dateText: string, format: ShareFormat): Promise<Blob> {
  const [W, H] = SIZES[format];
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');
  await document.fonts?.ready;
  const ink = css('--ink') || '#22201c';
  const surface = css('--surface-100') || '#fbf6ee';
  const highlight = css('--highlight') || '#f6c343';
  const onHighlight = css('--on-highlight') || '#22201c';
  const muted = css('--ink-muted') || '#5e574d';

  ctx.fillStyle = surface;
  ctx.fillRect(0, 0, W, H);

  const portrait = format === 'status';
  const cardW = portrait ? 840 : 1040;
  const cardH = portrait ? 1100 : 440;
  const x = (W - cardW) / 2;
  const y = portrait ? 360 : 70;
  // offset solid shadow
  ctx.fillStyle = ink;
  roundRect(ctx, x, y + 16, cardW, cardH, 48);
  ctx.fill();
  ctx.fillStyle = highlight;
  roundRect(ctx, x, y, cardW, cardH, 48);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = ink;
  ctx.stroke();

  const pad = portrait ? 80 : 64;
  ctx.fillStyle = onHighlight;
  ctx.font = `800 ${portrait ? 36 : 28}px Nunito, sans-serif`;
  ctx.fillText('EARNED', x + pad, y + pad + 20);
  ctx.font = `600 ${portrait ? 96 : 64}px Fredoka, Nunito, sans-serif`;
  let ty = y + pad + (portrait ? 160 : 110);
  for (const l of wrap(ctx, badge.name, cardW - pad * 2)) {
    ctx.fillText(l, x + pad, ty);
    ty += portrait ? 108 : 72;
  }
  ctx.font = `600 ${portrait ? 56 : 40}px Nunito, sans-serif`;
  ty += portrait ? 40 : 10;
  for (const l of wrap(ctx, `“${badge.line}”`, cardW - pad * 2)) {
    ctx.fillText(l, x + pad, ty);
    ty += portrait ? 72 : 52;
  }
  ctx.font = `600 ${portrait ? 40 : 30}px Nunito, sans-serif`;
  ctx.fillText(dateText, x + pad, y + cardH - pad + 10);

  ctx.fillStyle = muted;
  ctx.font = `700 ${portrait ? 32 : 24}px Nunito, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(config.appName, W / 2, H - (portrait ? 80 : 28));

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not make image'))), 'image/png'),
  );
}

/** Web Share with the image; falls back to a download. Returns how it was shared. */
export async function shareAchievement(badge: BadgeDef, dateText: string, format: ShareFormat): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob = await renderAchievementPng(badge, dateText, format);
  const file = new File([blob], `${badge.id}-${format}.png`, { type: 'image/png' });
  const text = `${badge.line}. Learning AI with ${config.appName}.`;
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded';
}

/** Referral framed as a gift. */
export async function shareGift(): Promise<'shared' | 'copied' | 'cancelled'> {
  const url = `${location.origin}${config.referralPath}`;
  const text = `I'm learning AI in 10-minute sessions. Here's free access to week 1 for you:`;
  if (navigator.share) {
    try {
      await navigator.share({ text, url });
      return 'shared';
    } catch {
      return 'cancelled';
    }
  }
  await navigator.clipboard?.writeText(`${text} ${url}`);
  return 'copied';
}
