# HTML 查看器

在 iPhone 上打开并全屏运行本地 HTML 文件的查看器。文件只在浏览器本地读取，不上传。

直接能用的链接：https://htmlviewer-2eqzcy.surge.sh

## 手机上怎么用

1. 用 iPhone Safari 打开上面的链接（第一次需要联网）。
2. 点「打开 HTML 文件」→ 系统「文件」选择器 → 选你的 `.html` / `.htm`。
3. 内容全屏运行：左上角返回、右上角刷新。JavaScript、Canvas、WebGL、WebAudio 都正常。
4. 离线：Safari 分享 → 添加到主屏幕。第一次联网打开后外壳会被 Service Worker 缓存，之后断网也能从主屏幕启动、选本地文件运行。
5. 微信里：点开链接 → 右上角「…」→ 在默认浏览器打开。微信内置浏览器的文件选择器可能受限，Safari 最稳。
6. 粘贴代码：卡片里的「粘贴 HTML 代码」，支持普通 HTML 源码，也支持 `data:text/html;base64,...`。

## 文件

- `index.html`：查看器本体，单文件，零外部请求
- `sw.js`、`manifest.webmanifest`、`assets/`：PWA 外壳，用于“添加到主屏幕 + 离线”

## 说明

- 查看器本体完全自包含，CSS/JS/图标全内联，直接用文件打开也零请求。
- 线上版另外多了同源的 `sw.js + manifest + 图标`，只用于添加到主屏幕和离线，不引入任何第三方。
