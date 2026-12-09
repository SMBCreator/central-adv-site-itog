"use client";

import { useState } from "react";

import { Check, Link2 } from "lucide-react";

interface ShareButtonsProps {
  url: string;
  title: string;
}

const pill =
  "font-ui border-border hover:bg-accent focus-visible:ring-ring inline-flex h-11 items-center gap-2 rounded-full border px-5 text-[13px] outline-none transition-colors duration-300 focus-visible:ring-2";

export function ShareButtons({ url, title }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const targets = [
    { label: "Макс", href: `https://max.ru/:share?text=${encodedTitle}%20${encodedUrl}` },
    {
      label: "ВКонтакте",
      href: `https://vk.com/share.php?url=${encodedUrl}&title=${encodedTitle}`,
    },
    {
      label: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
    },
  ];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {targets.map((target) => (
        <a
          key={target.label}
          href={target.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Поделиться в ${target.label}`}
          className={pill}
        >
          {target.label}
        </a>
      ))}
      <button type="button" onClick={copyLink} className={pill}>
        {copied ? (
          <Check aria-hidden className="size-4" />
        ) : (
          <Link2 aria-hidden className="size-4" />
        )}
        <span aria-live="polite">{copied ? "Скопировано" : "Копировать ссылку"}</span>
      </button>
    </div>
  );
}
