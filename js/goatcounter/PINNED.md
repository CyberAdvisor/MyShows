# GoatCounter count.js, pinned

`count.js` is GoatCounter's counting script (https://github.com/arp242/goatcounter, `public/count.js`, ISC licence, see the header in the file), copied at tag v2.7.0 (commit 7e91d8a9bdbb0dd48496e498c5680f8f3477a1b4; SHA-256 of the original 030ad75a7c80a04107a9b91f79e4b1572da0a583a80a9b67e111b310da11cbe9), by way of My Books' pinned copy.

One change: the line `q: location.search,` in `get_data` is removed, so a page's query string is never sent. Everything else is unchanged.

It is served from myshows.fyi itself, so no outside code runs on the pages; only the counts go to https://myshowsfyi.goatcounter.com. The landing page and the app load it from their `<head>`. To update: copy `public/count.js` from a newer tag, remove the same line, update this note, and run `npm test` and `npm run check:site`.
