import { cn } from "@/lib/utils";

export function ContentUnavailable({
  what = "материалы",
  className,
}: {
  what?: string;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "border-border bg-accent text-foreground rounded-2xl border p-6 text-base leading-relaxed text-pretty sm:p-8",
        className,
      )}
    >
      <p className="font-display text-lg leading-snug">
        Не удалось загрузить {what}
      </p>
      <p className="text-muted-foreground mt-2">
        Сервер временно недоступен. Обновите страницу через несколько минут
        или свяжитесь с нами, если проблема не исчезает.
      </p>
    </div>
  );
}
