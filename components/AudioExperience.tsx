"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play, SkipForward, Volume2, VolumeX } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { useI18n } from "./i18n/LanguageProvider";

const ENTERED_KEY = "ykynx-entered";

export function AudioExperience({ tracks }: { tracks: string[] }) {
  const { t } = useI18n();
  const reducedMotion = useReducedMotion() ?? false;
  const audioRef = useRef<HTMLAudioElement>(null);
  const errorCount = useRef(0);
  const [hydrated, setHydrated] = useState(false);
  const [entered, setEntered] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);

  // While set, the hero video is playing with its own sound before the songs.
  const introRef = useRef<HTMLVideoElement | null>(null);
  const endIntroRef = useRef<(() => void) | null>(null);
  const pathname = usePathname();

  const startTrack = useCallback(
    (index: number) => {
      if (tracks.length === 0) return;
      const audio = audioRef.current;
      if (!audio) return;
      const next = ((index % tracks.length) + tracks.length) % tracks.length;
      setTrackIndex(next);
      audio.src = tracks[next];
      const attempt = audio.play();
      if (attempt) {
        attempt.catch(() => {
          setPlaying(false);
        });
      }
    },
    [tracks],
  );

  // Leaving the home page removes the video, so move on to the songs.
  useEffect(() => {
    endIntroRef.current?.();
  }, [pathname]);

  const playIntro = (video: HTMLVideoElement) => {
    const audio = audioRef.current;
    // Unlock the audio element during the click, so phones let it start later.
    if (audio && tracks.length > 0) {
      audio.src = tracks[0];
      audio.play().catch(() => {});
      audio.pause();
    }

    const finish = () => {
      if (introRef.current !== video) return;
      introRef.current = null;
      endIntroRef.current = null;
      video.removeEventListener("ended", finish);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      delete video.dataset.intro;
      video.muted = true;
      video.loop = true;
      if (video.isConnected) video.play().catch(() => {});
      setPlaying(false);
      startTrack(0);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => {
      if (!video.ended) setPlaying(false);
    };

    introRef.current = video;
    endIntroRef.current = finish;
    video.dataset.intro = "1";
    video.loop = false;
    video.muted = audio?.muted ?? false;
    video.currentTime = 0;
    video.addEventListener("ended", finish);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.play().catch(finish);
  };

  useEffect(() => {
    let wasEntered = false;
    try {
      wasEntered = window.sessionStorage.getItem(ENTERED_KEY) === "1";
    } catch {
      wasEntered = false;
    }
    setHydrated(true);
    if (wasEntered) {
      setEntered(true);
      if (tracks.length > 0) {
        const timer = window.setTimeout(() => startTrack(0), 60);
        return () => window.clearTimeout(timer);
      }
    }
  }, [startTrack, tracks.length]);

  useEffect(() => {
    if (!hydrated || entered) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [hydrated, entered]);

  const enter = () => {
    setEntered(true);
    try {
      window.sessionStorage.setItem(ENTERED_KEY, "1");
    } catch {
      // Ignore unavailable storage; the overlay stays closed for this visit.
    }
    const video = document.querySelector<HTMLVideoElement>("video[data-hero-video]");
    if (video) {
      playIntro(video);
    } else {
      startTrack(trackIndex);
    }
  };

  const togglePlay = () => {
    const intro = introRef.current;
    if (intro) {
      if (intro.paused) intro.play().catch(() => {});
      else intro.pause();
      return;
    }
    const audio = audioRef.current;
    if (!audio || tracks.length === 0) return;
    if (audio.paused) {
      if (!audio.src) {
        startTrack(trackIndex);
      } else {
        const attempt = audio.play();
        if (attempt) attempt.catch(() => setPlaying(false));
      }
    } else {
      audio.pause();
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    if (introRef.current) introRef.current.muted = audio.muted;
    setMuted(audio.muted);
  };

  const nextTrack = () => {
    if (introRef.current) {
      endIntroRef.current?.();
      return;
    }
    if (tracks.length === 0) return;
    errorCount.current = 0;
    startTrack(trackIndex + 1);
  };

  const handleEnded = () => {
    errorCount.current = 0;
    startTrack(trackIndex + 1);
  };

  const handleError = () => {
    if (tracks.length <= 1) {
      setPlaying(false);
      return;
    }
    errorCount.current += 1;
    if (errorCount.current >= tracks.length) {
      setPlaying(false);
      return;
    }
    startTrack(trackIndex + 1);
  };

  return (
    <>
      <audio
        ref={audioRef}
        className="hidden"
        preload="metadata"
        onPlay={() => {
          errorCount.current = 0;
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onEnded={handleEnded}
        onError={handleError}
      />

      <AnimatePresence>
        {hydrated && !entered && (
          <motion.div
            key="enter-screen"
            role="dialog"
            aria-modal="true"
            aria-label={t("enter.aria")}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[150] flex flex-col items-center justify-center overflow-hidden bg-ink/95 px-6 text-center backdrop-blur-xl"
          >
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember/[0.06] blur-3xl" />
            <div className="pointer-events-none absolute inset-[14%] rounded-full border border-white/[0.06]" />
            <div className="pointer-events-none absolute inset-[24%] rounded-full border border-white/[0.05]" />

            <div className="relative flex flex-col items-center">
              <BrandMark className="h-11 w-11 text-paper/75" />
              <p className="eyebrow mt-8 text-paper/55">{t("enter.eyebrow")}</p>
              <button
                type="button"
                onClick={enter}
                autoFocus
                className="btn btn-primary mt-8 min-h-[3.1rem] px-8 text-[0.82rem]"
              >
                {t("enter.button")}
              </button>
              <p className="mt-5 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-dim">
                {tracks.length > 0 ? t("enter.soundHint") : t("enter.noSoundHint")}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {hydrated && entered && tracks.length > 0 && (
        <div
          className="fixed end-4 z-[120] flex items-center gap-1 rounded-full border border-white/15 bg-ink/80 p-1.5 shadow-[0_16px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl"
          style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
        >
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? t("music.pause") : t("music.play")}
            title={playing ? t("music.pause") : t("music.play")}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink transition hover:bg-ember"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={nextTrack}
            aria-label={t("music.next")}
            title={t("music.next")}
            className="flex h-10 w-10 items-center justify-center rounded-full text-paper/75 transition hover:bg-white/[0.06] hover:text-paper"
          >
            <SkipForward className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? t("music.unmute") : t("music.mute")}
            title={muted ? t("music.unmute") : t("music.mute")}
            className="flex h-10 w-10 items-center justify-center rounded-full text-paper/75 transition hover:bg-white/[0.06] hover:text-paper"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      )}
    </>
  );
}
