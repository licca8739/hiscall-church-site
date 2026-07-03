# His Call Church - Cloudflare Pages用

Cloudflare Pages の「Direct Upload / ZIPアップロード」用に整理したZIPです。

- `index.html` がZIP直下にあります。
- Netlify Functions用の `/.netlify/functions/youtube-rss` は Cloudflare Pages Functions用の `/api/youtube-rss` に変更済みです。
- YouTube更新は `functions/api/youtube-rss.js` がYouTube RSSを取得して反映します。
- 旧 `netlify/` フォルダと `__MACOSX` / `.DS_Store` は除外しています。

Cloudflare Pagesでアップロード後、YouTube欄が更新されない場合は、以下URLをブラウザで確認してください。

`https://公開URL/api/youtube-rss?channel_id=UCOLo68xv1LEPiu6eYZeJAJA&max=4`
