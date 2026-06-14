// WhatsApp number for Book Now click-to-chat
export const WHATSAPP_NUMBER = "8801872539403";

export function buildWhatsAppLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// Extract a YouTube/Vimeo embed URL from any URL
export function toEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    // YouTube
    if (u.hostname.includes("youtube.com")) {
      const id = u.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
      const path = u.pathname.split("/").filter(Boolean);
      if (path[0] === "embed" && path[1]) return `https://www.youtube.com/embed/${path[1]}`;
      if (path[0] === "shorts" && path[1]) return `https://www.youtube.com/embed/${path[1]}`;
    }
    if (u.hostname === "youtu.be") {
      const id = u.pathname.replace("/", "");
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    // Vimeo
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean).pop();
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }
    return url;
  } catch {
    return null;
  }
}

export function youtubeThumb(url: string): string | null {
  try {
    const u = new URL(url);
    let id: string | null = null;
    if (u.hostname.includes("youtube.com")) {
      id = u.searchParams.get("v") ?? u.pathname.split("/").pop() ?? null;
    } else if (u.hostname === "youtu.be") {
      id = u.pathname.replace("/", "");
    }
    if (id) return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    return null;
  } catch {
    return null;
  }
}
