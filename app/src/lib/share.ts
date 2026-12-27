import type { BadgeDef } from './badges.ts';
import { config } from '../config.ts';

/**
 * Sharing a badge. The image is drawn on the phone in the Practical AI look (dark gallery, paper card,
 * Newsreader + Instrument Sans) and nothing is uploaded: the learner picks where it goes.
 */
export type ShareFormat = 'status' | 'square' | 'wide';

export const SHARE_FORMATS: { key: ShareFormat; label: string; hint: string }[] = [
  { key: 'status', label: 'Status', hint: 'WhatsApp status and stories' },
  { key: 'square', label: 'Square', hint: 'Chats, Facebook and Instagram posts' },
  { key: 'wide', label: 'Wide', hint: 'LinkedIn and Facebook links' },
];

const C = {
  home: '#211a1d',
  homeInk: '#f3ede6',
  homeMuted: '#b9aca3',
  paper: '#fbf8f3',
  paperInk: '#1d1b1a',
  paperMuted: '#5b5652',
  apricot: '#fbb162',
  navy: '#16204d',
  red: '#f2493e',
  olive: '#b8ad6b',
  burgundy: '#6f2338',
};
/** The logo mark's shapes, the same as in public/brand/practicalai-mark.svg (64-unit grid). */
const MARK_BUBBLE = 'M18 7H46A12 12 0 0 1 58 19V36A12 12 0 0 1 46 48H31L20.2 58.2A2.5 2.5 0 0 1 16 56.4V47.8A12 12 0 0 1 6 36V19A12 12 0 0 1 18 7Z';
const MARK_TICK = 'M20 28.5 28.5 37 44.5 18.5';
const SERIF = 'Newsreader, Georgia, serif';
const SANS = '"Instrument Sans", system-ui, sans-serif';

interface Layout {
  W: number;
  H: number;
  headerY: number;
  card: [number, number, number, number];
  /** Baseline of the slogan. The web address goes under it. */
  footerY: number;
  slogan: number;
  address: number;
  medal: number;
  name: number;
  line: number;
  meta: number;
  /** Most lines for the badge's first-person line. */
  lineLines: number;
  wide: boolean;
}

const LAYOUTS: Record<ShareFormat, Layout> = {
  status: { W: 1080, H: 1920, headerY: 230, card: [90, 400, 900, 1200], footerY: 1715, slogan: 36, address: 48, medal: 150, name: 96, line: 52, meta: 34, lineLines: 3, wide: false },
  square: { W: 1080, H: 1080, headerY: 100, card: [90, 150, 900, 780], footerY: 995, slogan: 28, address: 42, medal: 72, name: 72, line: 40, meta: 28, lineLines: 2, wide: false },
  wide: { W: 1200, H: 627, headerY: 64, card: [60, 100, 1080, 410], footerY: 561, slogan: 22, address: 34, medal: 110, name: 60, line: 32, meta: 24, lineLines: 2, wide: true },
};

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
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
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1]!.replace(/[\s,.;:]+\S*$/, '')}…`;
    return kept;
  }
  return lines;
}

/** The mark (a speech bubble with a tick) and the name with an italic "AI", as on the logo. */
function drawMark(ctx: CanvasRenderingContext2D, cx: number, y: number, scale: number) {
  ctx.save();
  const size = Math.round(44 * scale);
  const parts: [string, string, string][] = [
    ['Practical ', `600 ${size}px ${SERIF}`, C.homeInk],
    ['AI', `italic 600 ${size}px ${SERIF}`, C.apricot],
  ];
  const widths = parts.map(([t, f]) => {
    ctx.font = f;
    return ctx.measureText(t).width;
  });
  const wordW = widths.reduce((a, b) => a + b, 0);
  const u = (54 * scale) / 64; // the mark is drawn on a 64-unit grid, 54px tall at scale 1
  const markW = 64 * u;
  const ox = cx - (markW + 12 * scale + wordW) / 2;

  ctx.save();
  ctx.translate(ox, y - 48 * u); // the bubble sits on the text baseline, its tail hangs below
  ctx.scale(u, u);
  ctx.fillStyle = C.apricot;
  ctx.fill(new Path2D(MARK_BUBBLE));
  ctx.strokeStyle = C.navy;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(MARK_TICK));
  ctx.restore();

  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  let x = ox + markW + 12 * scale;
  parts.forEach(([t, f, colour], i) => {
    ctx.font = f;
    ctx.fillStyle = colour;
    ctx.fillText(t, x, y);
    x += widths[i]!;
  });
  ctx.restore();
}

/** The badge's symbol as a picture the canvas can draw, in navy. Null if this browser can't. */
async function symbolImage(svg: SVGElement | undefined, size: number): Promise<HTMLImageElement | null> {
  if (!svg) return null;
  try {
    const copy = svg.cloneNode(true) as SVGElement;
    copy.setAttribute('width', String(size));
    copy.setAttribute('height', String(size));
    copy.setAttribute('stroke', C.navy);
    // Symbols with filled shapes use currentColor.
    copy.setAttribute('color', C.navy);
    copy.removeAttribute('class');
    const img = new Image();
    img.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
    await img.decode();
    return img;
  } catch {
    return null;
  }
}

/** A medal: two ribbon tails behind an apricot disc with the badge's own symbol, or a star without one. */
function drawMedal(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, symbol: HTMLImageElement | null) {
  ctx.save();
  const tail = (dx: number, colour: string) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(cx + dx * 0.15 * r, cy + 0.2 * r);
    ctx.lineTo(cx + dx * 0.75 * r, cy + 1.35 * r);
    ctx.lineTo(cx + dx * 0.42 * r, cy + 1.25 * r);
    ctx.lineTo(cx + dx * 0.22 * r, cy + 1.5 * r);
    ctx.lineTo(cx - dx * 0.25 * r, cy + 0.4 * r);
    ctx.closePath();
    ctx.fill();
  };
  tail(-1, C.navy);
  tail(1, C.red);
  ctx.fillStyle = C.apricot;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C.paperInk;
  ctx.globalAlpha = 0.18;
  ctx.lineWidth = Math.max(2, r * 0.05);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  if (symbol) {
    ctx.drawImage(symbol, cx - r * 0.5, cy - r * 0.5, r, r);
    ctx.restore();
    return;
  }
  ctx.fillStyle = C.navy;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r * 0.5 : r * 0.21;
    const px = cx + Math.cos(a) * rr;
    const py = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The largest size, up to `most`, at which the text fits. */
export function fitSize(most: number, room: number, widthAt: (size: number) => number): number {
  const w = widthAt(most);
  return w <= room ? most : Math.floor((most * room) / w);
}

async function fontsReady(): Promise<void> {
  try {
    await Promise.all([
      document.fonts.load(`600 40px ${SERIF}`),
      document.fonts.load(`italic 400 40px ${SERIF}`),
      document.fonts.load(`600 30px ${SANS}`),
    ]);
  } catch {
    /* draw with fallbacks */
  }
}

export interface ShareDetails {
  dateText: string;
  /** Shown as "Dean earned this" when given. */
  firstName?: string;
  /** The badge's icon as shown on screen, for the medal. */
  symbol?: SVGElement;
}

/** Renders an achievement as a PNG: 1080x1920 (status), 1080x1080 (square) or 1200x627 (wide). */
export async function renderAchievementPng(badge: BadgeDef, details: ShareDetails, format: ShareFormat): Promise<Blob> {
  const L = LAYOUTS[format];
  const canvas = document.createElement('canvas');
  canvas.width = L.W;
  canvas.height = L.H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');
  await fontsReady();
  const medalRadius = L.wide ? L.medal / 2 + 20 : L.medal;
  const symbol = await symbolImage(details.symbol, medalRadius);

  ctx.fillStyle = C.home;
  ctx.fillRect(0, 0, L.W, L.H);
  drawMark(ctx, L.W / 2, L.headerY, L.wide ? 0.8 : format === 'square' ? 1.1 : 1.8);

  const [x, y, w, h] = L.card;
  ctx.fillStyle = C.burgundy;
  ctx.beginPath();
  ctx.roundRect(x, y + 14, w, h, 36);
  ctx.fill();
  ctx.fillStyle = C.paper;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 36);
  ctx.fill();

  const who = details.firstName ? `${details.firstName} earned` : 'Earned';
  const meta = details.dateText;
  ctx.textBaseline = 'alphabetic';

  if (L.wide) {
    const r = medalRadius;
    const mx = x + 70 + r;
    drawMedal(ctx, mx, y + h / 2 - r * 0.3, r, symbol);
    const tx = mx + r + 70;
    const tw = x + w - 60 - tx;
    let ty = y + 90;
    ctx.textAlign = 'left';
    ctx.fillStyle = C.paperMuted;
    ctx.font = `600 ${L.meta}px ${SANS}`;
    ctx.fillText(who.toUpperCase(), tx, ty);
    ty += L.name + 10;
    ctx.fillStyle = C.paperInk;
    ctx.font = `600 ${L.name}px ${SERIF}`;
    for (const l of wrap(ctx, badge.name, tw, 2)) {
      ctx.fillText(l, tx, ty);
      ty += L.name * 1.08;
    }
    ctx.font = `italic 400 ${L.line}px ${SERIF}`;
    ty += 8;
    for (const l of wrap(ctx, `“${badge.line}”`, tw, L.lineLines)) {
      ctx.fillText(l, tx, ty);
      ty += L.line * 1.35;
    }
    ctx.fillStyle = C.paperMuted;
    ctx.font = `500 ${L.meta}px ${SANS}`;
    ctx.fillText(meta, tx, y + h - 50);
  } else {
    const cx = x + w / 2;
    const tw = w - 140;
    const r = medalRadius;
    let ty = y + (format === 'square' ? 80 : 110);
    ctx.textAlign = 'center';
    ctx.fillStyle = C.paperMuted;
    ctx.font = `600 ${L.meta}px ${SANS}`;
    ctx.fillText(who.toUpperCase(), cx, ty);
    ty += 40 + r;
    drawMedal(ctx, cx, ty, r, symbol);
    ty += r * 1.5 + 40 + L.name;
    ctx.fillStyle = C.paperInk;
    ctx.font = `600 ${L.name}px ${SERIF}`;
    for (const l of wrap(ctx, badge.name, tw, 2)) {
      ctx.fillText(l, cx, ty);
      ty += L.name * 1.08;
    }
    ty += L.line * 0.6;
    ctx.font = `italic 400 ${L.line}px ${SERIF}`;
    for (const l of wrap(ctx, `“${badge.line}”`, tw, L.lineLines)) {
      ctx.fillText(l, cx, ty);
      ty += L.line * 1.35;
    }
    ctx.fillStyle = C.paperMuted;
    ctx.font = `500 ${L.meta}px ${SANS}`;
    ctx.fillText(meta, cx, y + h - 70);
  }

  // The address on its own line and large: some apps drop the message and keep only the picture.
  ctx.textAlign = 'center';
  ctx.fillStyle = C.homeMuted;
  ctx.font = `500 ${L.slogan}px ${SANS}`;
  ctx.fillText(`Learn AI ${config.dailyTime}`, L.W / 2, L.footerY);
  ctx.fillStyle = C.homeInk;
  const width = (size: number) => {
    ctx.font = `600 ${size}px ${SANS}`;
    return ctx.measureText(location.host).width;
  };
  const size = fitSize(L.address, w, width);
  ctx.font = `600 ${size}px ${SANS}`;
  ctx.fillText(location.host, L.W / 2, L.footerY + L.address * 1.25);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not make image'))), 'image/png'),
  );
}

/** The words that go with a shared badge, ending with the site's address. */
export function shareMessage(badge: BadgeDef): string {
  return `${badge.line}! I'm learning AI ${config.dailyTime} with ${config.appName}. Try it free: ${location.origin}`;
}

export function shareFileName(badge: BadgeDef, format: ShareFormat): string {
  return `${config.appName.toLowerCase().replace(/\s+/g, '-')}-${badge.id}-${format}.png`;
}

/** True when this phone's share sheet can take an image (most Android and iPhone browsers). */
export function canShareImage(): boolean {
  try {
    const probe = new File([new Blob(['x'], { type: 'image/png' })], 'x.png', { type: 'image/png' });
    return Boolean(navigator.canShare?.({ files: [probe] }));
  } catch {
    return false;
  }
}

/** Opens the phone's share sheet with the image and message (WhatsApp, Facebook, LinkedIn...). */
export async function shareImage(blob: Blob, name: string, text: string): Promise<'shared' | 'cancelled' | 'unsupported'> {
  const file = new File([blob], name, { type: 'image/png' });
  if (!navigator.canShare?.({ files: [file] })) return 'unsupported';
  try {
    await navigator.share({ files: [file], text });
    return 'shared';
  } catch (e) {
    return (e as Error).name === 'AbortError' ? 'cancelled' : 'unsupported';
  }
}

/** Saves the image to the phone (Downloads), e.g. to post as a WhatsApp status. */
export function saveImage(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** A WhatsApp link that opens a new message with the text filled in (the learner picks the chat). */
export function whatsAppLink(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function copyMessage(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** One-tap share used by the dev page: the share sheet with the image, or a download. */
export async function shareAchievement(badge: BadgeDef, dateText: string, format: ShareFormat): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob = await renderAchievementPng(badge, { dateText }, format);
  const name = shareFileName(badge, format);
  const how = await shareImage(blob, name, shareMessage(badge));
  if (how === 'shared' || how === 'cancelled') return how;
  saveImage(blob, name);
  return 'downloaded';
}

/** Referral framed as a gift. */
export async function shareGift(): Promise<'shared' | 'copied' | 'cancelled'> {
  const url = `${location.origin}${config.referralPath}`;
  const text = `I'm learning to use AI with ${config.appName}, ${config.dailyTime}. Here's free access to week 1 for you:`;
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
