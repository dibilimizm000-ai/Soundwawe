
export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim();

  if (!q) return Response.json({ tracks: [] });

  const api = new URL("https://commons.wikimedia.org/w/api.php");
  api.searchParams.set("action", "query");
  api.searchParams.set("format", "json");
  api.searchParams.set("generator", "search");
  api.searchParams.set("gsrsearch", `filetype:audio ${q}`);
  api.searchParams.set("gsrnamespace", "6");
  api.searchParams.set("gsrlimit", "30");
  api.searchParams.set("prop", "imageinfo");
  api.searchParams.set("iiprop", "url|extmetadata");

  const response = await fetch(api, {
    headers: {
      "User-Agent": "SoundwaveMusicSite/1.0"
    }
  });

  if (!response.ok) {
    return new Response("Catalogue unavailable", { status: 502 });
  }

  const data = await response.json();
  const pages = Object.values(data.query?.pages || {});

  const tracks = pages.map(page => {
    const info = page.imageinfo?.[0];
    if (!info?.url) return null;

    return {
      title: page.title.replace(/^File:/, ""),
      artist: "Wikimedia Commons",
      url: info.url
    };
  }).filter(Boolean).filter(track =>
    /\.(mp3|ogg|oga|wav|flac)(\?|$)/i.test(track.url)
  );

  return Response.json({ tracks });
}
