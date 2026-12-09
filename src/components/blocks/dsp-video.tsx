export function DspVideo() {
  return (
    <section
      aria-label="Как работает Central DSP — видео 30 секунд"
      className="container pb-16 lg:pb-24"
    >
      <div className="bg-background overflow-hidden rounded-2xl border shadow-sm">
        <video
          className="block aspect-video w-full"
          src="/video/central-dsp-site-30s.mp4"
          poster="/video/central-dsp-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-describedby="dsp-video-desc"
        />
      </div>
      <p id="dsp-video-desc" className="sr-only">
        Ролик о Central DSP: настройка кампании со ставкой и бюджетом,
        таргетинг сужает аудиторию до нужного сегмента, встроенный скоринг
        отсекает ботов и слабые площадки, а дашборд показывает результат —
        показы, CTR и заявки.
      </p>
    </section>
  );
}
