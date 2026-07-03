/**
 * Cloudflare Pages Function: /api/youtube-rss
 * YouTube RSSフィードを取得し、最新N件をJSONで返す
 * APIキー不要。フロント側は /api/youtube-rss?channel_id=UCxxxx&max=4 を呼び出します。
 */

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  const CHANNEL_ID = url.searchParams.get("channel_id") || "UCOLo68xv1LEPiu6eYZeJAJA";
  const MAX = Math.min(parseInt(url.searchParams.get("max") || "4", 10), 10);

  const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=3600, s-maxage=3600",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const res = await fetch(RSS_URL, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; HisCallSite/1.0)",
        "Accept": "application/atom+xml, application/xml, text/xml",
      },
    });

    if (!res.ok) {
      throw new Error(`YouTube RSS fetch failed: ${res.status}`);
    }

    const xml = await res.text();

    const entries = [];
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    let match;

    while ((match = entryRegex.exec(xml)) !== null && entries.length < MAX) {
      const block = match[1];

      const videoId = extract(block, "<yt:videoId>", "</yt:videoId>");
      const title = decodeXml(extract(block, "<title>", "</title>"));
      const published = extract(block, "<published>", "</published>");
      const updated = extract(block, "<updated>", "</updated>");

      const thumbMatch = block.match(/media:thumbnail[^>]+url="([^"]+)"/);
      const thumbnail = thumbMatch ? thumbMatch[1] : `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

      const viewsMatch = block.match(/media:statistics[^>]+views="([^"]+)"/);
      const views = viewsMatch ? parseInt(viewsMatch[1], 10) : null;

      if (videoId) {
        entries.push({
          videoId,
          title,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          thumbnail,
          published: published || updated,
          views,
        });
      }
    }

    return new Response(JSON.stringify({ ok: true, videos: entries }), {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message, videos: [] }), {
      status: 200,
      headers: corsHeaders,
    });
  }
}

function extract(str, open, close) {
  const s = str.indexOf(open);
  if (s === -1) return "";
  const e = str.indexOf(close, s + open.length);
  if (e === -1) return "";
  return str.slice(s + open.length, e).trim();
}

function decodeXml(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<!\[CDATA\[([\s\S]*?)]]>/g, "$1");
}
