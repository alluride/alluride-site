"use client";

import Image from "next/image";
import { useState } from "react";
import type { ArticleVideo } from "@/lib/resources";

/**
 * A YouTube Short inside an article. Shows our own cover picture first; nothing loads from YouTube
 * (no cookies, no slow player) until the visitor presses play.
 */
export function YouTubeShort({ video }: { video: ArticleVideo }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className="mx-auto w-full max-w-[300px]">
      <div className="relative aspect-[9/16] overflow-hidden rounded-3xl bg-navy">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            ref={(el) => el?.focus()}
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${video.title}`}
            className="group absolute inset-0 h-full w-full cursor-pointer"
          >
            <Image src={video.poster} alt="" fill sizes="300px" className="object-cover" />
            <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-lime text-navy shadow-lg transition-transform group-hover:scale-110">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="ml-1 h-7 w-7"><path d="M7 4.5v15l12-7.5z" /></svg>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 text-center text-xs text-muted">
        {video.title} ({video.seconds} seconds).{" "}
        <a href={`https://www.youtube.com/shorts/${video.id}`} target="_blank" rel="noopener noreferrer">Watch on YouTube</a>
      </figcaption>
    </figure>
  );
}
