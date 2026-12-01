import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import s from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet';

interface Common {
  variant?: ButtonVariant;
  /** Destructive primary: danger fill. Always pair with an icon and a word. */
  tone?: 'danger';
  icon?: LucideIcon;
  iconAfter?: LucideIcon;
  full?: boolean;
  children: ReactNode;
}

type AsButton = Common & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type AsLink = Common & { href: string; external?: boolean; onClick?: () => void; className?: string };

/** Labels are 1-3 words that name the outcome. Never "Submit" or "OK". */
export function Button(props: AsButton | AsLink) {
  const { variant = 'primary', tone, icon: Icon, iconAfter: After, full, children } = props;
  const cls = [s.btn, tone === 'danger' && variant === 'primary' ? s.danger : s[variant], full && s.full, props.className]
    .filter(Boolean)
    .join(' ');
  const content = (
    <>
      {Icon && <Icon size={24} strokeWidth={2} aria-hidden="true" />}
      <span>{children}</span>
      {After && <After size={24} strokeWidth={2} aria-hidden="true" />}
    </>
  );
  const data = variant === 'primary' ? { 'data-primary': 'true' } : {};
  if ('href' in props && props.href !== undefined) {
    const { href, external, onClick } = props;
    return (
      <a
        href={href}
        className={cls}
        onClick={onClick}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...data}
      >
        {content}
      </a>
    );
  }
  const { variant: _v, tone: _t, icon: _i, iconAfter: _a, full: _f, children: _c, className: _cn, ...rest } = props as AsButton;
  void _v; void _t; void _i; void _a; void _f; void _c; void _cn;
  return (
    <button type="button" {...rest} className={cls} {...data}>
      {content}
    </button>
  );
}
