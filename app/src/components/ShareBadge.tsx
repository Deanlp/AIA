import { useEffect, useId, useRef, useState } from 'react';
import { Copy, Download, MessageCircle, Share2 } from 'lucide-react';
import { useApp } from '../AppState.tsx';
import { iconFor } from './AchievementCard.tsx';
import { Button } from './Button.tsx';
import { ChoiceGroup } from './ChoiceGroup.tsx';
import { Sheet } from './Sheet.tsx';
import type { BadgeDef } from '../lib/badges.ts';
import {
  SHARE_FORMATS,
  canShareImage,
  copyMessage,
  renderAchievementPng,
  saveImage,
  shareFileName,
  shareImage,
  shareMessage,
  whatsAppLink,
  type ShareFormat,
} from '../lib/share.ts';
import { formatDate, now } from '../lib/time.ts';
import s from './ShareBadge.module.css';

interface Props {
  badge: BadgeDef;
  earnedAt?: number;
  onClose: () => void;
  /** Shared, sent, saved or copied. The note says what to do next, if anything. */
  onDone: (note: string | null) => void;
}

/**
 * Share my win: a preview of the image, a size for where it's going, and ways to send it. WhatsApp first.
 * Used on Rewards and wherever a badge has just appeared. Sharing earns "Proud of it".
 */
export function ShareBadge({ badge, earnedAt, onClose, onDone }: Props) {
  const { settings, award } = useApp();
  const firstName = settings?.firstName;
  // Just earned, and not read back from the phone yet: that's today.
  const [today] = useState(now);
  const dateText = formatDate(earnedAt ?? today);
  const symbol = useRef<HTMLSpanElement>(null);
  const Icon = iconFor(badge);
  const done = async (note: string | null) => {
    await award(['proud-of-it'], true);
    onDone(note);
  };
  const id = useId();
  const [format, setFormat] = useState<ShareFormat>('status');
  const [withName, setWithName] = useState(Boolean(firstName));
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canShare = canShareImage();
  const text = shareMessage(badge);
  const name = shareFileName(badge, format);

  useEffect(() => {
    let live = true;
    let url: string | null = null;
    setImage(null);
    renderAchievementPng(badge, { dateText, firstName: withName ? firstName : undefined, symbol: symbol.current?.querySelector('svg') ?? undefined }, format)
      .then((blob) => {
        if (!live) return;
        url = URL.createObjectURL(blob);
        setImage({ blob, url });
      })
      .catch(() => {
        if (live) setError("Couldn't make the image on this phone. You can still send the message.");
      });
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [badge, dateText, firstName, withName, format]);

  const save = () => {
    if (!image) return;
    saveImage(image.blob, name);
    void done(format === 'status' ? 'Image saved. In WhatsApp, open Updates and add it to your status.' : 'Image saved to your phone.');
  };

  return (
    <Sheet
      title="Share my win"
      onClose={onClose}
      actions={
        <>
          {canShare ? (
            <Button
              full
              icon={Share2}
              disabled={!image}
              onClick={async () => {
                if (!image) return;
                const how = await shareImage(image.blob, name, text);
                if (how === 'shared') await done(null);
                else if (how === 'unsupported') save();
              }}
            >
              Share image
            </Button>
          ) : (
            <Button full icon={Download} disabled={!image} onClick={save}>
              Save image
            </Button>
          )}
          <Button
            variant="secondary"
            full
            icon={MessageCircle}
            href={whatsAppLink(text)}
            external
            // Let the link open before the sheet closes.
            onClick={() => setTimeout(() => void done(null), 0)}
          >
            Send on WhatsApp
          </Button>
          {canShare && (
            <Button variant="quiet" full icon={Download} disabled={!image} onClick={save}>
              Save image
            </Button>
          )}
          <Button
            variant="quiet"
            full
            icon={Copy}
            onClick={async () => {
              if (await copyMessage(text)) await done('Message copied. Paste it into any chat or post.');
              else setError("Couldn't copy on this phone.");
            }}
          >
            Copy message
          </Button>
        </>
      }
    >
      {/* The badge's own symbol, for the picture to copy. */}
      <span className={s.symbol} ref={symbol}>
        <Icon aria-hidden="true" />
      </span>
      <div className={s.preview} data-format={format}>
        {image ? <img src={image.url} alt={`Your ${badge.name} badge image`} /> : <p className="caption">Making your image…</p>}
      </div>
      <p className="caption" id={`${id}-size`}>
        Size: {SHARE_FORMATS.find((f) => f.key === format)?.hint}
      </p>
      <ChoiceGroup
        labelledBy={`${id}-size`}
        value={format}
        onChange={(k) => setFormat(k as ShareFormat)}
        className={s.chips}
        itemClassName={s.chip}
        options={SHARE_FORMATS.map((f) => ({ key: f.key, content: f.label, label: `${f.label}: ${f.hint}` }))}
      />
      {firstName && (
        <label className={`body ${s.check}`}>
          <input type="checkbox" checked={withName} onChange={(e) => setWithName(e.target.checked)} />
          Show my name on the image
        </label>
      )}
      <p className="caption">Send on WhatsApp sends the message with a link to {location.host}. Nothing is uploaded: you choose where it goes.</p>
      {error && (
        <p className="body" role="status">
          {error}
        </p>
      )}
    </Sheet>
  );
}
