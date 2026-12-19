import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Subtitles,
  Volume2,
  VolumeX
} from 'lucide-react';

let ytApiPromise = null;

function loadYouTubeApi() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is unavailable'));
  }
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousReady === 'function') {
        try {
          previousReady();
        } catch {
          // Ignore errors from chained callbacks
        }
      }
      if (window.YT && window.YT.Player) {
        resolve(window.YT);
      }
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        ytApiPromise = null;
        reject(new Error('Không thể tải YouTube IFrame API'));
      };
      document.head.appendChild(script);
    } else if (window.YT && window.YT.Player) {
      resolve(window.YT);
    }
  });

  return ytApiPromise;
}

function applyCaptions(player, lang) {
  if (!player) return;
  try {
    const mods = typeof player.getOptions === 'function' ? player.getOptions() || [] : [];
    const mod = mods.includes('captions')
      ? 'captions'
      : mods.includes('cc')
      ? 'cc'
      : 'captions';

    if (lang === 'off') {
      player.setOption?.(mod, 'track', {});
      player.unloadModule?.(mod);
      return;
    }

    player.loadModule?.(mod);
    const tracklist = player.getOption?.(mod, 'tracklist');
    let matchedTrack = null;
    if (Array.isArray(tracklist) && tracklist.length > 0) {
      const prefix = `${lang}-`;
      matchedTrack =
        tracklist.find((t) => t?.languageCode === lang && t?.kind !== 'asr') ||
        tracklist.find(
          (t) => String(t?.languageCode || '').startsWith(prefix) && t?.kind !== 'asr'
        ) ||
        tracklist.find(
          (t) => t?.languageCode === lang || String(t?.languageCode || '').startsWith(prefix)
        ) ||
        null;
    }

    player.setOption?.(mod, 'track', matchedTrack || { languageCode: lang });
  } catch {
    // Player may still be initializing caption track metadata
  }
}

function formatSeconds(sec) {
  const safe = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0;
  const mm = String(Math.floor(safe / 60)).padStart(2, '0');
  const ss = String(safe % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function getYouTubeErrorMessage(code) {
  switch (code) {
    case 2:
      return `Video YouTube ID không hợp lệ (mã lỗi ${code}).`;
    case 5:
      return `Trình phát HTML5 gặp sự cố với video này (mã lỗi ${code}).`;
    case 100:
      return `Video không tồn tại hoặc đang ở chế độ riêng tư (mã lỗi ${code}).`;
    case 101:
    case 150:
      return `Chủ sở hữu video không cho phép phát nhúng trực tiếp (mã lỗi ${code}).`;
    default:
      return `Không thể phát video nhúng từ YouTube (mã lỗi ${code ?? 'không xác định'}).`;
  }
}

const PLAYBACK_SPEEDS = [0.75, 1, 1.25];

export default function YouTubeListeningPlayer({ videoId, title, hasEnSub = false }) {
  const containerRef = useRef(null);
  const iframeRef = useRef(null);
  const playerRef = useRef(null);

  const seekingRef = useRef(false);
  const subtitleLangRef = useRef('vi');
  const playbackRateRef = useRef(1);
  const appliedPlayPrefsRef = useRef(false);
  const isPlayingRef = useRef(false);
  const captionRetryRef = useRef(null);

  const [reloadNonce, setReloadNonce] = useState(0);
  const [ready, setReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [subtitleLang, setSubtitleLang] = useState('vi');
  const [playerError, setPlayerError] = useState(null);

  function scheduleCaptionApply(player, delayMs) {
    if (captionRetryRef.current) {
      clearTimeout(captionRetryRef.current);
      captionRetryRef.current = null;
    }
    if (!player) return;
    captionRetryRef.current = setTimeout(() => {
      captionRetryRef.current = null;
      applyCaptions(player, subtitleLangRef.current);
    }, delayMs);
  }

  function sendCommand(func, args = []) {
    try {
      const win = iframeRef.current?.contentWindow;
      if (win) {
        win.postMessage(
          JSON.stringify({ event: 'command', func, args }),
          'https://www.youtube-nocookie.com'
        );
      }
    } catch {
      // Ignore postMessage fallback errors
    }
  }

  useEffect(() => {
    if (!videoId || !containerRef.current) return undefined;

    let cancelled = false;
    let pollId = null;
    let pollTick = 0;

    setReady(false);
    setIsPlaying(false);
    setIsMuted(false);
    setCurrentTime(0);
    setDuration(0);
    setPlaybackRate(1);
    setSubtitleLang('vi');
    setPlayerError(null);

    isPlayingRef.current = false;
    subtitleLangRef.current = 'vi';
    playbackRateRef.current = 1;
    seekingRef.current = false;
    appliedPlayPrefsRef.current = false;
    if (captionRetryRef.current) {
      clearTimeout(captionRetryRef.current);
      captionRetryRef.current = null;
    }

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
      videoId
    )}?enablejsapi=1&controls=1&fs=1&playsinline=1&rel=0&iv_load_policy=3&cc_load_policy=1&cc_lang_pref=vi&hl=vi&origin=${encodeURIComponent(
      origin
    )}`;

    const iframe = document.createElement('iframe');
    iframe.id = `yt-player-${videoId}-${reloadNonce}`;
    iframe.src = src;
    iframe.title = title || 'YouTube Listening Player';
    iframe.allow =
      'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = '0';
    iframe.style.display = 'block';
    iframe.style.pointerEvents = 'auto';

    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(iframe);
    iframeRef.current = iframe;

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !iframeRef.current) return;

        const player = new YT.Player(iframeRef.current, {
          events: {
            onReady: (event) => {
              if (cancelled) return;
              const target = event.target;
              playerRef.current = target;
              setReady(true);

              try {
                const dur = Number(target.getDuration?.() || 0);
                if (dur > 0) setDuration(dur);
                setIsMuted(Boolean(target.isMuted?.()));
              } catch {
                // Ignore transient metadata read errors
              }

              applyCaptions(target, subtitleLangRef.current);

              pollId = setInterval(() => {
                if (cancelled || !playerRef.current || seekingRef.current) return;
                pollTick += 1;
                if (!isPlayingRef.current && pollTick % 2 !== 0) return;

                try {
                  const t = Number(playerRef.current.getCurrentTime?.() || 0);
                  const d = Number(playerRef.current.getDuration?.() || 0);
                  if (Number.isFinite(t)) setCurrentTime(t);
                  if (Number.isFinite(d) && d > 0) setDuration(d);
                } catch {
                  // Ignore polling error during teardown
                }
              }, 400);
            },
            onApiChange: (event) => {
              if (cancelled) return;
              applyCaptions(event.target, subtitleLangRef.current);
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const target = event.target;
              const playing = event.data === YT.PlayerState.PLAYING;
              isPlayingRef.current = playing;
              setIsPlaying(playing);

              try {
                const d = Number(target.getDuration?.() || 0);
                if (Number.isFinite(d) && d > 0) setDuration(d);
              } catch {
                // Ignore
              }

              if (playing) {
                applyCaptions(target, subtitleLangRef.current);
                scheduleCaptionApply(target, 600);
                if (!appliedPlayPrefsRef.current) {
                  appliedPlayPrefsRef.current = true;
                  try {
                    target.setPlaybackRate?.(playbackRateRef.current);
                  } catch {
                    // Ignore
                  }
                }
              }
            },
            onError: (event) => {
              if (cancelled) return;
              setPlayerError(getYouTubeErrorMessage(event.data));
            }
          }
        });

        playerRef.current = player;
      })
      .catch(() => {
        // Native iframe controls remain usable even if iframe_api fails to load
      });

    return () => {
      cancelled = true;
      if (pollId) clearInterval(pollId);
      if (captionRetryRef.current) {
        clearTimeout(captionRetryRef.current);
        captionRetryRef.current = null;
      }
      try {
        playerRef.current?.destroy?.();
      } catch {
        // Ignore teardown errors
      }
      playerRef.current = null;
      iframeRef.current = null;
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [videoId, reloadNonce]);

  function handleTogglePlay() {
    const player = playerRef.current;
    if (isPlaying) {
      if (player?.pauseVideo) {
        player.pauseVideo();
      } else {
        sendCommand('pauseVideo');
      }
      isPlayingRef.current = false;
      setIsPlaying(false);
    } else {
      if (player?.playVideo) {
        player.playVideo();
      } else {
        sendCommand('playVideo');
      }
      isPlayingRef.current = true;
      setIsPlaying(true);
    }
  }

  function handleSeekBy(deltaSeconds) {
    const player = playerRef.current;
    let baseTime = currentTime;
    try {
      if (player?.getCurrentTime) {
        baseTime = Number(player.getCurrentTime()) || 0;
      }
    } catch {
      // Fallback to state currentTime
    }
    const maxDur = duration > 0 ? duration : baseTime + Math.max(0, deltaSeconds);
    const targetTime = Math.max(0, Math.min(maxDur, baseTime + deltaSeconds));
    setCurrentTime(targetTime);
    if (player?.seekTo) {
      player.seekTo(targetTime, true);
    } else {
      sendCommand('seekTo', [targetTime, true]);
    }
  }

  function handleSeekCommit(value) {
    const targetTime = Number(value) || 0;
    seekingRef.current = false;
    setCurrentTime(targetTime);
    if (playerRef.current?.seekTo) {
      playerRef.current.seekTo(targetTime, true);
    } else {
      sendCommand('seekTo', [targetTime, true]);
    }
  }

  function handleToggleMute() {
    const player = playerRef.current;
    const nextMuted = !isMuted;
    if (nextMuted) {
      if (player?.mute) player.mute();
      else sendCommand('mute');
    } else {
      if (player?.unMute) player.unMute();
      else sendCommand('unMute');
    }
    setIsMuted(nextMuted);
  }

  function handleChangeSpeed(rate) {
    playbackRateRef.current = rate;
    setPlaybackRate(rate);
    if (playerRef.current?.setPlaybackRate) {
      try {
        playerRef.current.setPlaybackRate(rate);
      } catch {
        sendCommand('setPlaybackRate', [rate]);
      }
    } else {
      sendCommand('setPlaybackRate', [rate]);
    }
  }

  function handleChangeSubtitle(lang) {
    subtitleLangRef.current = lang;
    setSubtitleLang(lang);
    applyCaptions(playerRef.current, lang);
    if (playerRef.current) {
      scheduleCaptionApply(playerRef.current, 350);
    }
  }

  function handleReloadPlayer() {
    setReloadNonce((n) => n + 1);
  }

  return (
    <div className="w-full">
      {/* 16:9 Imperative YouTube IFrame Mount */}
      <div ref={containerRef} className="relative aspect-video w-full bg-black" />

      {/* Always-Clickable In-App Control Bar */}
      <div className="bg-slate-900 px-3.5 py-2.5 text-slate-100 space-y-2">
        {/* Row 1: Progress scrubber */}
        <div className="flex items-center gap-2.5 text-[11px] font-mono text-slate-300">
          <span className="w-10 text-right shrink-0">{formatSeconds(currentTime)}</span>
          <input
            type="range"
            aria-label="Tiến độ video"
            min={0}
            max={duration > 0 ? duration : 100}
            step={0.5}
            value={Math.min(currentTime, duration > 0 ? duration : 100)}
            disabled={!ready && duration <= 0}
            onPointerDown={() => {
              seekingRef.current = true;
            }}
            onChange={(e) => {
              seekingRef.current = true;
              setCurrentTime(Number(e.target.value));
            }}
            onPointerUp={(e) => handleSeekCommit(e.target.value)}
            onKeyUp={(e) => handleSeekCommit(e.target.value)}
            onBlur={(e) => {
              if (seekingRef.current) {
                handleSeekCommit(e.target.value);
              }
            }}
            className="h-1.5 flex-1 cursor-pointer accent-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
          />
          <span className="w-10 shrink-0">{formatSeconds(duration)}</span>
        </div>

        {/* Row 2: Playback, Seek, Mute, Speed, Subtitles & Reload */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-400 transition"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Tạm dừng' : 'Phát'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSeekBy(-5)}
              title="Lùi 5 giây"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>-5s</span>
            </button>

            <button
              type="button"
              onClick={() => handleSeekBy(5)}
              title="Tua 5 giây"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>+5s</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              title={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
              className="inline-flex items-center justify-center rounded-lg bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700 transition"
            >
              {isMuted ? <VolumeX className="h-4 w-4 text-amber-400" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <div className="flex items-center rounded-lg bg-slate-800 p-0.5">
              {PLAYBACK_SPEEDS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => handleChangeSpeed(rate)}
                  className={`rounded-md px-2 py-1 text-[11px] font-bold transition ${
                    playbackRate === rate
                      ? 'bg-sky-500 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex items-center gap-1 rounded-lg bg-slate-800 p-0.5">
              <Subtitles className="ml-1.5 h-3.5 w-3.5 text-slate-400" />
              <button
                type="button"
                onClick={() => handleChangeSubtitle('vi')}
                className={`rounded-md px-2 py-1 text-[11px] font-bold transition ${
                  subtitleLang === 'vi'
                    ? 'bg-emerald-500 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Sub Việt
              </button>
              {hasEnSub && (
                <button
                  type="button"
                  onClick={() => handleChangeSubtitle('en')}
                  className={`rounded-md px-2 py-1 text-[11px] font-bold transition ${
                    subtitleLang === 'en'
                      ? 'bg-indigo-500 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Sub Anh
                </button>
              )}
              <button
                type="button"
                onClick={() => handleChangeSubtitle('off')}
                className={`rounded-md px-2 py-1 text-[11px] font-bold transition ${
                  subtitleLang === 'off'
                    ? 'bg-slate-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Tắt Sub
              </button>
            </div>

            <button
              type="button"
              onClick={handleReloadPlayer}
              title="Tải lại trình phát YouTube"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-700 transition"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Tải lại</span>
            </button>
          </div>
        </div>
      </div>

      {playerError && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>{playerError}</span>
          </div>
          <a
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 font-bold text-white hover:bg-amber-700"
          >
            Mở trên YouTube <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}
    </div>
  );
}
