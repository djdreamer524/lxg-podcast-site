// Writes latest.json with the newest video in the "League Episodes" playlist.
// Run by .github/workflows/update-latest.yml every hour.
// Optional: add a repo secret YT_API_KEY (YouTube Data API v3) to see past the feed's 15-video limit.
import { writeFileSync, readFileSync } from 'node:fs';
const PLAYLIST = 'PLh8YqQ9d83mRDLzF7_xEYFgNO3B9IgTTY';
const decode = s => (s || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&amp;/g, '&').trim();
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)); return m ? decode(m[1]) : ''; };

export function parseFeed(xml) {
  const entries = xml.split('<entry>').slice(1).map(e => ({
    id: tag(e, 'yt:videoId'),
    title: tag(e, 'title'),
    published: tag(e, 'published'),
    description: tag(e, 'media:description'),
    thumb: (e.match(/<media:thumbnail[^>]*url="([^"]+)"/) || [])[1] || ''
  })).filter(v => v.id);
  entries.sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
  return entries[0] || null;
}

async function fromApi(key) {
  let best = null, page = '';
  for (let i = 0; i < 10; i++) {
    const u = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${PLAYLIST}&key=${key}${page ? '&pageToken=' + page : ''}`;
    const r = await fetch(u); if (!r.ok) throw new Error('api ' + r.status);
    const d = await r.json();
    for (const it of d.items || []) {
      const when = it.contentDetails?.videoPublishedAt; if (!when) continue;
      if (!best || Date.parse(when) > Date.parse(best.published)) {
        const t = it.snippet.thumbnails || {};
        best = { id: it.contentDetails.videoId, title: it.snippet.title, published: when,
          description: it.snippet.description || '', thumb: (t.maxres || t.high || t.medium || {}).url || '' };
      }
    }
    if (!d.nextPageToken) break; page = d.nextPageToken;
  }
  return best;
}

let v = null;
if (process.env.YT_API_KEY) { try { v = await fromApi(process.env.YT_API_KEY); } catch (e) { console.warn(e.message); } }
if (!v) {
  const r = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST}`);
  if (!r.ok) throw new Error('feed ' + r.status);
  v = parseFeed(await r.text());
}
if (!v) throw new Error('no videos found');
const out = JSON.stringify(v, null, 2) + '\n';
let old = ''; try { old = readFileSync('latest.json', 'utf8'); } catch {}
if (out !== old) { writeFileSync('latest.json', out); console.log('Updated:', v.title); } else console.log('No change:', v.title);
