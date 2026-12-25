import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from './Button.tsx';
import { findPrompts } from '../lib/prompts.ts';
import s from './CopyPrompt.module.css';

/** One "Copy prompt" button per example prompt on a lesson screen. Copies only on a tap. */
export function CopyPrompts({ text }: { text: string }) {
  const prompts = findPrompts(text);
  const [result, setResult] = useState<{ i: number; ok: boolean } | null>(null);
  if (prompts.length === 0) return null;

  const copy = async (i: number) => {
    try {
      await navigator.clipboard.writeText(prompts[i]!);
      setResult({ i, ok: true });
    } catch {
      setResult({ i, ok: false });
    }
  };

  return (
    <div className={s.group}>
      {prompts.map((p, i) => {
        const copied = result?.ok && result.i === i;
        return (
          <Button key={p} variant="secondary" icon={copied ? Check : Copy} onClick={() => void copy(i)}>
            {copied ? 'Copied' : prompts.length > 1 ? `Copy prompt ${i + 1}` : 'Copy prompt'}
          </Button>
        );
      })}
      <p className={result && !result.ok ? 'caption' : 'sr-only'} role="status">
        {result ? (result.ok ? 'Copied. Paste it into your AI app.' : 'Press and hold the text to copy it.') : ''}
      </p>
    </div>
  );
}
