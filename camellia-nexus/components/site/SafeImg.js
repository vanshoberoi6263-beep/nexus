"use client";
import { useEffect, useRef, useState } from "react";

// <img> that quietly falls back to a soft brand gradient if the image fails to load.
export default function SafeImg({ src, alt = "", priority = false, ...rest }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef(null);
  // Catch images that already failed before React hydrated.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);
  if (!src || failed) {
    return <div aria-hidden="true" style={{ width: "100%", height: "100%", background: "linear-gradient(140deg,#ff2d48,#8b0010)" }} />;
  }
  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}
