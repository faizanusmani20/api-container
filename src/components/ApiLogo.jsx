import { useState } from "react";
import { logoUrl } from "../lib/logos.js";

// Official API/provider logo image, with a clean letter fallback if it fails to load.
export default function ApiLogo({ api, size = 24, className = "" }) {
  const [failed, setFailed] = useState(false);
  const url = logoUrl(api);
  if (!url || failed) {
    const letter = (api.n || "?").trim().charAt(0).toUpperCase();
    return (
      <span
        className={"api-logo fallback " + className}
        style={{ width: size, height: size, fontSize: Math.round(size * 0.48) }}
        aria-hidden="true"
      >{letter}</span>
    );
  }
  return (
    <img
      className={"api-logo " + className}
      src={url}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
