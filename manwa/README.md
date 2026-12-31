# 漫蛙（manwaup.cc / manwaur.cc）原生 VeneraX 源

由皮皮喵 PPcat 规则 **pp383（漫蛙）**、**pp388（漫蛙防走失）** 改写而成，不再内嵌 `_PP` 规则解释运行时，是独立可读的原生 `ComicSource` 脚本（约 13 KB/个）。

## 文件

| 文件 | key | 对应站点 | 状态 |
|---|---|---|---|
| `pp383_manwaup_cc.js` | `pp383_manwaup_cc` | https://manwaup.cc | 实测可用 |
| `pp388_manwaur_cc.js` | `pp388_manwaur_cc` | https://manwaur.cc（备用线路） | 实测可用 |
| `index.json` | — | 源库索引（2 条） | — |

## 改写了什么

| 皮皮喵规则里的写法 | VeneraX 原生写法 |
|---|---|
| `java.ajax` / `java.getString` / `java.curl` 同步请求 | `Network.get` + `await` |
| `java.fns.AES_Decrypt(encryptedPhotos, {key,iv:key}, true)` | `Convert.decodeBase64` → `Convert.decryptAesCbc` → `Convert.decodeUtf8` → `JSON.parse` |
| `ruleBookPageContent` 里 `fetch` + `CryptByte("decrypt",…)` 解密图片 | `comic.onImageLoad` 返回 `{url, headers, onResponse}`，在 `onResponse(ArrayBuffer)` 里 `Convert.decryptAesCbc` 后去 PKCS7 填充，回传 webp 字节 |
| `imgurl(url,isTrim)` + `java.getdirecturl` | `fixImg(u, trim)`：`/static/` 前的宿主统一成 `mmwwccffiimmgg2.cc`，封面去掉 `?v=123` |
| `ruleFindUrl` 里 140 个分类入口 | `explore` 5 个入口（最近更新 / 全部漫画 / 新番榜 / 人气榜 / 完结榜）+ `category`（类别 × 状态 × 地区 × 排序） |
| `ruleBookInit`（14.7 KB 混淆脚本，`postMsg` / `fetch`） | 直接丢弃：只做人机提示，不参与数据解析；核心规则没有引用它的任何变量 |

## 站点协议（2026-12 实测）

- 搜索：`GET /search?keyword=..&page=N` → HTML `.book-list li`，`maxPage` 取 `.pagination2 a[data-page]` 最大值
- 更新：`GET /getUpdate?page=15*(page-1)` → JSON `{books, total}`
- 列表：`GET /getBooks?page=..&sort=..&gender=..&end=..&area=..` → JSON `{books}`
- 榜单：`GET /rank?type=hot` → HTML `#rankList_1 / #rankList_2 / #rankList_3`（三个榜单同页）
- 详情：`GET /book/{id}` → `.detail-main-info-title` / `.detail-main-cover img@data-original` / `p.detail-main-info-author`（作者字段）/ `a.info-tag` / `.detail-desc` / `a.chapteritem`
- 章节：`GET /chapter/{ep}` → `#cp_img img[data-r-src]`（每张都加密）；旧协议 `encryptedPhotos='…'` + 16 位 key 分支也保留
- 图片：AES-128-CBC / PKCS7，`key = iv = "my2ecret782ecret"`，解密后为 WebP；请求只带 UA，不带 Referer

## 测试结果（node 版 VeneraX 仿真环境，真实联网）

`pp383_manwaup_cc.js`（关键词「火影」）：

- explore 5 个入口：最近更新 15 条（maxPage 105）、全部漫画 45 条、新番榜 50 条、人气榜 49 条、完结榜 50 条
- category：全部 45 条；TL向/连载中/韩国/新漫 42 条
- 搜索：第 1 页 35 条 maxPage=5，第 2 页 33 条，首条「火影忍者原画集」（作者 岸本斉史）
- 详情：`/book/322501` 章节 1 话，封面 200 JPEG
- 章节：`30801068` 74 张图；首图下载 66096 B 密文 → 解密 66092 B WebP；第二张解密 216364 B WebP
- 多章书 `/book/557124`（24 话）：作者 Chaerangbi、11 个标签；末话 69 张图，首图解密为 WebP

`pp388_manwaur_cc.js`（关键词「斗罗」）：

- 搜索 34 条 maxPage=5；`/book/15803`（228 话）章节列表完整，末话 23 张图，首图 182992 B 密文 → 182986 B WebP

## 其余 5 条「漫蛙」为什么没改

| 规则 | 域名 | 结论 |
|---|---|---|
| pp382 漫蛙 | manwaqj.cc | 域名已停放（HTTP 跳到移动错误页，HTTPS 466 JS 挑战），与 pp383 同一套规则，域名活了就能直接用同款代码 |
| pp387 漫蛙防走失 | manwaqg.cc | 同上（同一 IP 211.139.145.129） |
| pp384 漫蛙AI | manwa.me | DNS 指向 104.244.43.57，已失效；规则也不同 |
| pp385 漫蛙TW | www.manwatw.cc | 源站超时（502 upstream connect failed）；规则不同 |
| pp386 漫蛙漫画 | www.manwamh5.com | Cloudflare 直接 400 Bad Request，取不到页面；规则不同（H5 版） |

## 在 VeneraX 里使用

- 源库地址：`https://raw.githubusercontent.com/xianyu100863/ppcat-venera/main/manwa/index.json`
- 国内不稳时：`https://gh-proxy.com/https://raw.githubusercontent.com/xianyu100863/ppcat-venera/main/manwa/index.json`
- 或把单个 `.js` 的 raw 链接当单源地址添加。

## 已知限制

- `chapters` 以站点 DOM 顺序为准（实测第 1 话 → 最新一话）；站点若改为倒序，顺序会跟着变。
- 站点偶发人机验证（页面含「如果你看到这个讯息」）时会抛出明确错误，不会返回空章节。
- 只做了 VeneraX（≥1.6.0）验证；Venera 原版若 `Convert.decryptAesCbc` 接口不同则不保证。
