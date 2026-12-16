import React, { useEffect, useRef } from 'react';
import { ShoppingBag } from 'lucide-react';
import {
  FILM_ANCHORS,
  FILM_ASSETS,
  PRODUCTS,
  REEL_DURATION,
  TOTAL_FRAMES,
  formatEgp,
} from '../data/bakeryData';
import { Product } from '../types/bakery';

interface ScrollFilmHeroProps {
  onNavigate: (target: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onQuickAdd: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onFilmProgress?: (pastHero: boolean) => void;
}

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

function reelTimeToFrame(t: number): number {
  const clamped = clamp(t, 0, REEL_DURATION);
  for (let i = 0; i < FILM_ANCHORS.length - 1; i++) {
    const [t0, f0] = FILM_ANCHORS[i];
    const [t1, f1] = FILM_ANCHORS[i + 1];
    if (clamped <= t1 || i === FILM_ANCHORS.length - 2) {
      const u = clamp((clamped - t0) / (t1 - t0));
      const smoothstep = u * u * (3 - 2 * u);
      const blend = 0.6 * u + 0.4 * smoothstep;
      return f0 + (f1 - f0) * blend;
    }
  }
  return TOTAL_FRAMES - 1;
}

const WORKER_SOURCE = `
self.onmessage = async (event) => {
  const { url, offset } = event.data;
  try {
    if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
      self.postMessage({ error: 'unsupported' });
      return;
    }
    importScripts('https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js');
    const mp4boxfile = MP4Box.createFile();
    const canvas = new OffscreenCanvas(1600, 900);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let decoder = null;
    let trackInfo = null;
    const pendingEncodes = [];

    mp4boxfile.onReady = (info) => {
      const track = info.videoTracks[0];
      if (!track) return;
      trackInfo = track;

      let description;
      const trak = mp4boxfile.getTrackById(track.id);
      if (trak && trak.mdia && trak.mdia.minf && trak.mdia.minf.stbl && trak.mdia.minf.stbl.stsd) {
        for (const entry of trak.mdia.minf.stbl.stsd.entries) {
          const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
          if (box) {
            const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
            box.write(stream);
            description = new Uint8Array(stream.buffer, 8);
            break;
          }
        }
      }

      decoder = new VideoDecoder({
        output: (frame) => {
          const tsSec = (frame.timestamp || 0) / 1e6;
          const idx = Math.round(tsSec * 25) + offset;
          ctx.drawImage(frame, 0, 0, 1600, 900);
          frame.close();
          const p = canvas
            .convertToBlob({ type: 'image/jpeg', quality: 0.88 })
            .then((blob) => {
              self.postMessage({ i: idx, blob });
            })
            .catch(() => {});
          pendingEncodes.push(p);
        },
        error: () => {},
      });

      decoder.configure({
        codec: track.codec,
        codedWidth: track.track_width,
        codedHeight: track.track_height,
        description,
      });

      mp4boxfile.setExtractionOptions(track.id, null, { nbSamples: 100000 });
      mp4boxfile.start();
    };

    mp4boxfile.onSamples = (_id, _user, samples) => {
      if (!decoder || !trackInfo) return;
      for (const sample of samples) {
        const chunk = new EncodedVideoChunk({
          type: sample.is_sync ? 'key' : 'delta',
          timestamp: (sample.cts * 1e6) / sample.timescale,
          duration: (sample.duration * 1e6) / sample.timescale,
          data: sample.data,
        });
        decoder.decode(chunk);
      }
    };

    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok) throw new Error('fetch_failed');
    const buf = await response.arrayBuffer();
    buf.fileStart = 0;
    mp4boxfile.appendBuffer(buf);
    mp4boxfile.flush();

    if (decoder) {
      await decoder.flush();
      decoder.close();
    }
    await Promise.allSettled(pendingEncodes);
    self.postMessage({ done: true, offset });
  } catch (err) {
    self.postMessage({ error: String(err) });
  }
};
`;

interface BeatDef {
  id: string;
  tin: number;
  tout: number | null;
  stagger: number;
}

const BEAT_DEFS: BeatDef[] = [
  { id: 'b1', tin: 1.97, tout: 3.2, stagger: 0.067 },
  { id: 'b2', tin: 3.47, tout: 4.27, stagger: 0 },
  { id: 'b3', tin: 4.8, tout: 5.3, stagger: 0.03 },
  { id: 'b4', tin: 5.75, tout: 6.6, stagger: 0.03 },
  { id: 'b5', tin: 6.83, tout: null, stagger: 0 },
];

export const ScrollFilmHero: React.FC<ScrollFilmHeroProps> = ({
  onNavigate,
  cartCount,
  onOpenCart,
  onQuickAdd,
  onSelectProduct,
  onFilmProgress,
}) => {
  const filmRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroUiRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const greetingRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLHeadingElement>(null);
  const beatRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const signatureCroissant = PRODUCTS[0];

  // WAAPI entrance animation for hero elements
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const targets = [introRef.current, cardRef.current, greetingRef.current, wordmarkRef.current];
    targets.forEach((el, i) => {
      if (!el || typeof el.animate !== 'function') return;
      el.animate(
        [
          { opacity: 0, transform: 'translateY(16px)', filter: 'blur(6px)' },
          { opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' },
        ],
        {
          duration: 1000,
          delay: 120 + i * 90,
          easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
          fill: 'backwards',
        }
      );
    });
  }, []);

  // Main scroll film + WebCodecs worker + rAF beat orchestration
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const filmEl = filmRef.current;
    const canvas = canvasRef.current;
    if (!filmEl || !canvas) return;

    if (reduced) {
      const handleReducedScroll = () => {
        if (!onFilmProgress) return;
        const rect = filmEl.getBoundingClientRect();
        onFilmProgress(rect.bottom <= 120);
      };
      window.addEventListener('scroll', handleReducedScroll, { passive: true });
      handleReducedScroll();
      return () => window.removeEventListener('scroll', handleReducedScroll);
    }

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const frameBlobs: Array<Blob | null> = new Array(TOTAL_FRAMES).fill(null);
    const bitmapLru = new Map<number, ImageBitmap>();
    const decodingIndices = new Set<number>();
    const LRU_LIMIT = 48;

    // 3 key fallback stills (hero=0, shop=105, macro=211)
    const fallbackStills: Array<{ frame: number; img: HTMLImageElement; ready: boolean }> = [
      { frame: 0, img: new Image(), ready: false },
      { frame: 105, img: new Image(), ready: false },
      { frame: 211, img: new Image(), ready: false },
    ];
    const stillUrls = [FILM_ASSETS.heroStill, FILM_ASSETS.shopStill, FILM_ASSETS.macroStill];
    fallbackStills.forEach((entry, idx) => {
      entry.img.crossOrigin = 'anonymous';
      entry.img.referrerPolicy = 'no-referrer';
      entry.img.onload = () => {
        entry.ready = true;
        needsDraw = true;
      };
      entry.img.src = stillUrls[idx];
    });

    let canvasW = 0;
    let canvasH = 0;
    let lastDrawnFrame = -999;
    let lastFrameDir = 1;
    let currentTargetFrame = 0;
    let needsDraw = true;
    let canvasShown = false;
    let lastPastHero = false;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvasW = Math.round(window.innerWidth * dpr);
      canvasH = Math.round(window.innerHeight * dpr);
      canvas.width = canvasW;
      canvas.height = canvasH;
      needsDraw = true;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const requestBitmap = (idx: number) => {
      if (idx < 0 || idx >= TOTAL_FRAMES) return;
      if (bitmapLru.has(idx) || decodingIndices.has(idx)) return;
      const blob = frameBlobs[idx];
      if (!blob) return;
      decodingIndices.add(idx);
      createImageBitmap(blob)
        .then((bmp) => {
          decodingIndices.delete(idx);
          if (bitmapLru.size >= LRU_LIMIT) {
            const oldestKey = bitmapLru.keys().next().value;
            if (oldestKey !== undefined) {
              bitmapLru.get(oldestKey)?.close();
              bitmapLru.delete(oldestKey);
            }
          }
          bitmapLru.set(idx, bmp);
          if (Math.abs(idx - currentTargetFrame) <= 2) {
            needsDraw = true;
          }
        })
        .catch(() => {
          decodingIndices.delete(idx);
        });
    };

    const getSourceForFrame = (idx: number): ImageBitmap | HTMLImageElement | null => {
      const clampedIdx = clamp(idx, 0, TOTAL_FRAMES - 1);
      const exact = bitmapLru.get(clampedIdx);
      if (exact) {
        bitmapLru.delete(clampedIdx);
        bitmapLru.set(clampedIdx, exact);
        return exact;
      }
      requestBitmap(clampedIdx);

      // Search nearest decoded frame within +-8
      for (let dist = 1; dist <= 8; dist++) {
        const right = clampedIdx + dist;
        const left = clampedIdx - dist;
        if (right < TOTAL_FRAMES && bitmapLru.has(right)) return bitmapLru.get(right)!;
        if (left >= 0 && bitmapLru.has(left)) return bitmapLru.get(left)!;
      }

      // Fallback to nearest of the 3 key stills
      let best: HTMLImageElement | null = null;
      let bestDist = Infinity;
      for (const still of fallbackStills) {
        if (!still.ready) continue;
        const d = Math.abs(still.frame - clampedIdx);
        if (d < bestDist) {
          bestDist = d;
          best = still.img;
        }
      }
      return best;
    };

    const drawCover = (src: ImageBitmap | HTMLImageElement, alpha: number) => {
      const iw = 'naturalWidth' in src ? src.naturalWidth : src.width;
      const ih = 'naturalHeight' in src ? src.naturalHeight : src.height;
      if (!iw || !ih) return;
      const scale = Math.max(canvasW / iw, canvasH / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (canvasW - dw) * 0.5;
      const dy = (canvasH - dh) * 0.5;
      ctx.globalAlpha = alpha;
      ctx.drawImage(src, dx, dy, dw, dh);
    };

    const paintFrame = (f: number) => {
      const i0 = Math.floor(f);
      const i1 = Math.min(TOTAL_FRAMES - 1, i0 + 1);
      const frac = f - i0;

      // Prefetch 6 frames ahead in scroll direction
      for (let step = 1; step <= 6; step++) {
        requestBitmap(i0 + step * lastFrameDir);
      }

      const src0 = getSourceForFrame(i0);
      if (!src0) return;

      drawCover(src0, 1);
      if (frac > 0.02 && i1 !== i0) {
        const src1 = getSourceForFrame(i1);
        if (src1 && src1 !== src0) {
          drawCover(src1, frac);
        }
      }
      ctx.globalAlpha = 1;

      if (!canvasShown) {
        canvasShown = true;
        canvas.classList.add('ready');
      }
    };

    // Spawn Blob workers for clipA and clipB
    const workers: Worker[] = [];
    let workerBlobUrl: string | null = null;
    try {
      const workerBlob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
      workerBlobUrl = URL.createObjectURL(workerBlob);

      const spawnClipWorker = (url: string, offset: number) => {
        const w = new Worker(workerBlobUrl!);
        w.onmessage = (ev) => {
          const { i, blob } = ev.data || {};
          if (typeof i === 'number' && blob && i >= 0 && i < TOTAL_FRAMES) {
            frameBlobs[i] = blob;
            if (Math.abs(i - currentTargetFrame) <= 6) {
              requestBitmap(i);
            }
          }
        };
        w.postMessage({ url, offset });
        workers.push(w);
      };

      spawnClipWorker(FILM_ASSETS.clipA, 0);
      spawnClipWorker(FILM_ASSETS.clipB, 106);
    } catch {
      // Fallback stills remain active automatically
    }

    let rafId = 0;

    const tick = () => {
      const maxScroll = Math.max(1, filmEl.offsetHeight - window.innerHeight);
      const scrollY = window.scrollY;
      const p = clamp(scrollY / maxScroll);
      const t = p * REEL_DURATION;

      const pastHero = scrollY > filmEl.offsetHeight - window.innerHeight * 0.45;
      if (pastHero !== lastPastHero) {
        lastPastHero = pastHero;
        onFilmProgress?.(pastHero);
      }

      const targetFrame = reelTimeToFrame(t);
      if (targetFrame !== currentTargetFrame) {
        lastFrameDir = targetFrame >= currentTargetFrame ? 1 : -1;
        currentTargetFrame = targetFrame;
      }

      if (needsDraw || Math.abs(targetFrame - lastDrawnFrame) > 0.02) {
        paintFrame(targetFrame);
        lastDrawnFrame = targetFrame;
        needsDraw = false;
      }

      // Hero UI fade-out (t: 1.30 -> 1.43)
      if (heroUiRef.current) {
        const q = clamp((t - 1.3) / 0.13);
        heroUiRef.current.style.opacity = String(1 - q);
        heroUiRef.current.style.filter = q > 0.005 ? `blur(${(10 * q).toFixed(2)}px)` : 'none';
        heroUiRef.current.style.visibility = q >= 1 ? 'hidden' : 'visible';
      }

      // Update 5 text beats
      for (const beat of BEAT_DEFS) {
        const el = beatRefs.current[beat.id];
        if (!el) continue;
        const lines = el.querySelectorAll<HTMLElement>('.ln');
        const n = lines.length;
        const d0 = beat.stagger > 0 ? Math.max(0.06, 0.27 - beat.stagger * (n - 1)) : 0.13;
        const pout = beat.tout === null ? 0 : clamp((t - beat.tout) / 0.13);

        lines.forEach((line, i) => {
          const pin = clamp((t - beat.tin - i * beat.stagger) / d0);
          const e = 1 - Math.pow(1 - pin, 3);
          const opacity = e * (1 - pout);
          const blurPx = (1 - e) * 14 + pout * 12;
          const yEm = (1 - e) * 0.32;
          line.style.opacity = opacity.toFixed(3);
          line.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
          line.style.transform = yEm > 0.002 ? `translateY(${yEm.toFixed(3)}em)` : 'none';
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      workers.forEach((w) => w.terminate());
      if (workerBlobUrl) URL.revokeObjectURL(workerBlobUrl);
      bitmapLru.forEach((bmp) => bmp.close());
      bitmapLru.clear();
    };
  }, [onFilmProgress]);

  return (
    <section id="film" ref={filmRef} className="film-section">
      <div className="film-stage">
        <img
          src={FILM_ASSETS.heroStill}
          alt="أسطح باريس الذهبية عند الفجر فوق مخبز ميزون لوفان"
          className="film-still"
          referrerPolicy="no-referrer"
        />
        <canvas ref={canvasRef} id="cv" className="film-canvas" aria-hidden="true" />
        <div className="film-shade" aria-hidden="true" />

        {/* Hero UI */}
        <div ref={heroUiRef} className="hero-ui">
          <nav className="hero-nav" aria-label="التنقل الرئيسي">
            <a
              href="#film"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#film');
              }}
              className="d hero-logo"
            >
              ميزون لوفان
            </a>

            <div className="hero-links">
              <a
                href="#menu"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#menu');
                }}
              >
                القائمة والمتجر
              </a>
              <a
                href="#bakery"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#bakery');
                }}
              >
                مخبزنا
              </a>
              <a
                href="#visit"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#visit');
                }}
              >
                الزيارة
              </a>
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#5A3418] text-[#FBF4E2] hover:bg-[#2A1C12] transition-colors text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="فتح سلة المشتريات"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>السلة</span>
              <span className="tabular-nums">({cartCount})</span>
            </button>
          </nav>

          <p ref={introRef} className="hero-intro">
            مخبز باريسي للخبز المخمّر، والمخبوزات المورّقة، وصباحات دافئة. عجينة بالخميرة الطبيعية تُخبز طازجة كل فجر، وتصلك ساخنة أينما كنت.
          </p>

          <div ref={cardRef} className="hero-card">
            <h3 className="d text-[#5A3418]" style={{ fontSize: 'max(24px, calc(36 * var(--v)))', lineHeight: 1.15 }}>
              كرواسون الصباح
              <span className="block text-[#2A1C12] tabular-nums mt-1" style={{ fontSize: 'max(20px, calc(28 * var(--v)))' }}>
                {formatEgp(signatureCroissant.priceEgp)}
              </span>
            </h3>
            <p className="mt-3 text-[#2A1C12]/90" style={{ fontSize: 'max(13px, calc(16.5 * var(--v)))', lineHeight: 1.5 }}>
              توقيعنا اليومي: كرواسون غني بالزبدة الفرنسية، خفيف ومورّق بسبعٍ وعشرين طبقة ذهبية.
            </p>
            <div className="mt-4 pt-3 border-t border-[#5A3418]/30 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#5A3418]">مورّقات الصباح · مع القهوة</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectProduct(signatureCroissant)}
                  className="text-xs font-bold text-[#5A3418] underline underline-offset-4 hover:text-[#2A1C12] cursor-pointer whitespace-nowrap"
                >
                  التفاصيل
                </button>
                <button
                  type="button"
                  onClick={() => onQuickAdd(signatureCroissant)}
                  className="px-3 py-1.5 rounded-full bg-[#5A3418] text-[#FBF4E2] hover:bg-[#2A1C12] transition-colors text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  أضف للسلة +
                </button>
              </div>
            </div>
          </div>

          <div ref={greetingRef} className="hero-greeting">
            صباح الخير،
          </div>
          <h1 ref={wordmarkRef} className="d hero-wordmark">
            ميزون لوفان
          </h1>
        </div>

        {/* 5 Cinematic Text Beats */}
        <div
          ref={(el) => {
            beatRefs.current.b1 = el;
          }}
          className="beat d beat-1"
          aria-hidden="true"
        >
          <span className="ln">المدينة</span>
          <span className="ln">ما زالت نائمة،</span>
          <span className="ln">ونحن مستيقظون.</span>
        </div>

        <div
          ref={(el) => {
            beatRefs.current.b2 = el;
          }}
          className="beat d beat-2"
          aria-hidden="true"
        >
          <span className="ln">نعجن بشغف.</span>
        </div>

        <div
          ref={(el) => {
            beatRefs.current.b3 = el;
          }}
          className="beat d beat-3"
          aria-hidden="true"
        >
          <span className="ln">اختر مقعد النافذة.</span>
          <span className="ln">وابقَ معنا حتى</span>
          <span className="ln">آخر قطعة دافئة.</span>
        </div>

        <div
          ref={(el) => {
            beatRefs.current.b4 = el;
          }}
          className="beat d beat-4"
          aria-hidden="true"
        >
          <span className="ln">نُشكّلها</span>
          <span className="ln">في اللحظة التي</span>
          <span className="ln">تستيقظ فيها.</span>

          <div className="beat-4-stats">
            <div className="ln">
              <div className="font-sans text-xs sm:text-sm font-bold text-white/85">تخمير طبيعي</div>
              <div className="d text-white tabular-nums mt-1" style={{ fontSize: 'max(28px, calc(44 * var(--v)))' }}>
                ٧٢ ساعة
              </div>
            </div>
            <div className="ln">
              <div className="font-sans text-xs sm:text-sm font-bold text-white/85">حرارة الفرن</div>
              <div className="d text-white tabular-nums mt-1" style={{ fontSize: 'max(28px, calc(44 * var(--v)))' }}>
                ٢١٢° م
              </div>
            </div>
            <div className="ln">
              <div className="font-sans text-xs sm:text-sm font-bold text-white/85">طبقات الزبدة</div>
              <div className="d text-white tabular-nums mt-1" style={{ fontSize: 'max(28px, calc(44 * var(--v)))' }}>
                ٢٧ طبقة
              </div>
            </div>
          </div>
        </div>

        <div
          ref={(el) => {
            beatRefs.current.b5 = el;
          }}
          className="beat d beat-5"
          aria-hidden="true"
        >
          <span className="ln">هذه هي القَضمة</span>
          <span className="ln">التي استيقظنا لأجلها.</span>
        </div>
      </div>
    </section>
  );
};
