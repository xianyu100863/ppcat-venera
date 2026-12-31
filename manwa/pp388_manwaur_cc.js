// 漫蛙原生 VeneraX 源 —— 由皮皮喵 PPcat 规则 pp388_manwaur_cc（bookSourceUrl=https://manwaur.cc）改写
// 实验件：在 VeneraX 里跑通 搜索 / 详情 / 章节 / 图片解密。
// 站点协议（2026-12 实测）：
//   * 搜索  GET /search?keyword=..&page=N        HTML: .book-list li
//   * 分类  GET /getBooks?page=..&sort=..&gender=..&end=..&area=..   JSON: {books:[...]}
//   * 更新  GET /getUpdate?page=15*(page-1)      JSON: {books:[...],total:1570}
//   * 榜单  GET /rank?type=hot                   HTML: #rankList_1/2/3
//   * 详情  GET /book/{id}                       HTML: .detail-main-info-title / .chapteritem
//   * 章节  GET /chapter/{ep}                    HTML: #cp_img img[data-r-src]（图片为 AES-CBC 密文）
//   * 图片  下载后按 AES-128-CBC PKCS7, key=iv="my2ecret782ecret" 解密得 webp
class ManwaUr extends ComicSource {
  name = "漫蛙防走失"
  key = "pp388_manwaur_cc"
  version = "2.0.0"
  minAppVersion = "1.6.0"
  url = ""
  base = "https://manwaur.cc"
  imgHost = "mmwwccffiimmgg2.cc"
  imgKey = "my2ecret782ecret"
  ua = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"

  /* ---------------- 基础请求 ---------------- */
  reqHeaders(extra) {
    const h = { "User-Agent": this.ua, "Cookie": "ckc=1;" };
    if (extra) for (const k in extra) h[k] = extra[k];
    return h;
  }
  async get(path, referer) {
    const url = path.indexOf("http") === 0 ? path : this.base + path;
    const res = await Network.get(url, this.reqHeaders(referer ? { "Referer": referer } : null));
    if (res.status !== 200) throw "HTTP " + res.status + " " + url;
    return res.body;
  }
  async getJson(path) {
    const body = await this.get(path);
    try { return JSON.parse(body); } catch (e) { throw "接口返回不是 JSON: " + path; }
  }

  /* ---------------- 工具 ---------------- */
  // 对应 ppcat 规则里的 imgurl()：把 /static/ 前的宿主统一成图床域名，封面再去掉 ?v=xxx
  fixImg(u, trimQuery) {
    let s = String(u == null ? "" : u).trim();
    if (!s) return "";
    if (s.indexOf("//") === 0) s = "https:" + s;
    if (s.charAt(0) === "/") s = "https://" + this.imgHost + s;
    const m = s.match(/\/\/([^\/]+)\/static\//);
    if (m) s = s.replace(m[1], this.imgHost);
    if (trimQuery) s = s.replace(/\?v=\d+$/, "");
    return s;
  }
  bookId(href) {
    const m = String(href || "").match(/\/book\/(\d+)/);
    return m ? "/book/" + m[1] : "";
  }
  // 去掉 AES PKCS7 填充（VeneraX 的 Convert.decryptAesCbc 是裸 CBC，不会自动去填充）
  unpad(buf) {
    if (!buf.length) return buf;
    const pad = buf[buf.length - 1];
    if (pad >= 1 && pad <= 16 && pad <= buf.length) {
      let ok = true;
      for (let i = buf.length - pad; i < buf.length; i++) if (buf[i] !== pad) { ok = false; break; }
      if (ok) return buf.subarray(0, buf.length - pad);
    }
    return buf;
  }

  /* ---------------- 列表解析 ---------------- */
  fromJsonBook(b) {
    const tags = String(b.tags || "").split("|").filter(function (t) { return !!t; });
    return new Comic({
      id: "/book/" + b.id,
      title: String(b.book_name || "").trim(),
      subTitle: "",
      cover: this.fixImg(b.cover_url, true),
      tags: tags,
      description: String(b.summary || "")
    });
  }
  parseSearch(doc) {
    const items = doc.querySelectorAll(".book-list li");
    const out = [];
    const seen = {};
    for (let i = 0; i < items.length; i++) {
      const li = items[i];
      const anchors = li.querySelectorAll("a");
      let id = "";
      for (let j = 0; j < anchors.length; j++) {
        id = this.bookId(anchors[j].attributes.href);
        if (id) break;
      }
      if (!id || seen[id]) continue;
      const tEl = li.querySelector(".book-list-info-title");
      if (!tEl) continue;
      const title = tEl.text.trim();
      if (!title) continue;
      seen[id] = 1;
      const imgEl = li.querySelector("img");
      const kindEl = li.querySelector(".book-list-info-bottom-right-font");
      const authorEl = li.querySelector(".book-list-info-bottom-item");
      let author = "";
      if (authorEl) author = authorEl.text.trim().replace(/^作者[:：]\s*/, "").replace(/\.{2,}$/, "");
      const kind = kindEl ? kindEl.text.trim() : "";
      out.push(new Comic({
        id: id,
        title: title,
        subTitle: author,
        cover: imgEl ? this.fixImg(imgEl.attributes["data-original"] || imgEl.attributes.src || "", true) : "",
        tags: kind ? [kind] : [],
        description: ""
      }));
    }
    return out;
  }
  parseRank(html, listId) {
    const doc = new HtmlDocument(html);
    const list = doc.getElementById(listId);
    const out = [];
    if (!list) return out;
    const anchors = list.querySelectorAll("a");
    const seen = {};
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      const id = this.bookId(a.attributes.href);
      if (!id || seen[id]) continue;
      const tEl = a.querySelector(".rank-list-info-right-title");
      const title = tEl ? tEl.text.trim() : String(a.attributes.title || "").trim();
      if (!title) continue;
      seen[id] = 1;
      const imgEl = a.querySelector("img");
      out.push(new Comic({
        id: id,
        title: title,
        subTitle: "",
        cover: imgEl ? this.fixImg(imgEl.attributes["data-original"] || imgEl.attributes.src || "", true) : "",
        tags: [],
        description: ""
      }));
    }
    return out;
  }

  /* ---------------- 导航页 ---------------- */
  async loadUpdate(page) {
    const data = await this.getJson("/getUpdate?page=" + (15 * (page - 1)));
    const books = data.books || [];
    const total = Number(data.total || 0);
    return { comics: books.map((b) => this.fromJsonBook(b)), maxPage: total > 0 ? Math.ceil(total / 15) : page };
  }
  async loadBooks(q, page) {
    let path = "/getBooks?page=" + page;
    for (const k in q) {
      const v = q[k];
      if (v !== "" && v !== null && v !== undefined) path += "&" + k + "=" + encodeURIComponent(v);
    }
    const data = await this.getJson(path);
    const books = data.books || [];
    return { comics: books.map((b) => this.fromJsonBook(b)), maxPage: books.length ? page + 1 : page };
  }
  async loadRank(listId) {
    const html = await this.get("/rank?type=hot");
    return { comics: this.parseRank(html, listId), maxPage: 1 };
  }

  explore = [
    { title: "最近更新", type: "multiPageComicList", load: async (page) => await this.loadUpdate(page) },
    { title: "全部漫画", type: "multiPageComicList", load: async (page) => await this.loadBooks({ sort: "-1" }, page) },
    { title: "新番榜", type: "multiPageComicList", load: async (page) => await this.loadRank("rankList_1") },
    { title: "人气榜", type: "multiPageComicList", load: async (page) => await this.loadRank("rankList_2") },
    { title: "完结榜", type: "multiPageComicList", load: async (page) => await this.loadRank("rankList_3") }
  ]

  category = {
    title: "漫蛙分类",
    parts: [
      { name: "类别", type: "fixed", categories: ["全部", "一般向", "BL向", "禁漫", "TL向"], itemType: "category", categoryParams: ["", "2", "0", "1", "3"] }
    ],
    enableRankingPage: false
  }

  categoryComics = {
    load: async (category, param, options, page) => {
      const opt = options || [];
      const sortMap = { "0": "-1", "1": "0", "2": "1", "3": "2" };
      const endMap = { "0": "", "1": "1", "2": "2" };
      const areaMap = { "0": "", "1": "1", "2": "2", "3": "3", "4": "4", "5": "5", "6": "6" };
      const q = {
        sort: sortMap[opt[2] || "0"] || "-1",
        end: endMap[opt[0] || "0"],
        area: areaMap[opt[1] || "0"]
      };
      if (param) q.gender = param;
      return await this.loadBooks(q, page);
    },
    optionList: [
      { label: "状态", options: ["0-全部", "1-已完结", "2-连载中"] },
      { label: "地区", options: ["0-全部", "1-其他地区", "2-韩国", "3-日漫", "4-国漫", "5-台漫", "6-未分类"] },
      { label: "排序", options: ["0-最新更新", "1-最旧", "2-收藏", "3-新漫"] }
    ]
  }

  search = {
    load: async (keyword, options, page) => {
      const html = await this.get("/search?keyword=" + encodeURIComponent(keyword) + "&page=" + page);
      const doc = new HtmlDocument(html);
      let maxPage = 1;
      const links = doc.querySelectorAll(".pagination2 a");
      for (let i = 0; i < links.length; i++) {
        const p = parseInt(links[i].attributes["data-page"] || "0", 10);
        if (p > maxPage) maxPage = p;
      }
      return { comics: this.parseSearch(doc), maxPage: maxPage };
    }
  }

  /* ---------------- 详情 / 章节 / 图片 ---------------- */
  async loadInfo(id) {
    const path = String(id || "").charAt(0) === "/" ? String(id) : this.bookId(id);
    if (!path) throw "无效的漫画 id: " + id;
    const html = await this.get(path);
    const doc = new HtmlDocument(html);
    const tEl = doc.querySelector(".detail-main-info-title");
    const cEl = doc.querySelector(".detail-main-cover img");
    const dEl = doc.querySelector(".detail-desc");

    let author = "";
    const infos = doc.querySelectorAll(".detail-main-info-author");
    for (let i = 0; i < infos.length; i++) {
      const fieldEl = infos[i].querySelector(".detail-main-info-author-field");
      const label = fieldEl ? fieldEl.text.replace(/[:：\s]/g, "") : "";
      if (label === "作者") {
        const aEl = infos[i].querySelector("a");
        const vEl = infos[i].querySelector(".detail-main-info-value");
        author = aEl ? aEl.text.trim() : (vEl ? vEl.text.trim() : "");
        break;
      }
    }
    const tagEls = doc.querySelectorAll("a.info-tag");
    const tagList = [];
    for (let i = 0; i < tagEls.length; i++) {
      const t = tagEls[i].text.trim();
      if (t) tagList.push(t);
    }
    const chapters = new Map();
    const chEls = doc.querySelectorAll("a.chapteritem");
    for (let i = 0; i < chEls.length; i++) {
      const a = chEls[i];
      const m = String(a.attributes.href || "").match(/\/chapter\/(\d+)/);
      const epId = m ? m[1] : "";
      const name = a.text.trim();
      if (epId && name && !chapters.has(epId)) chapters.set(epId, name);
    }
    return new ComicDetails({
      title: tEl ? tEl.text.trim() : "",
      subTitle: author,
      cover: cEl ? this.fixImg(cEl.attributes["data-original"] || cEl.attributes.src || "", true) : "",
      description: dEl ? dEl.text.trim() : "",
      tags: { "类型": tagList },
      chapters: chapters
    });
  }

  parseChapterImages(html) {
    const out = [];
    // 1) 旧协议：页面内嵌 encryptedPhotos = '...'（AES 密文，key 为页面里第一个 16 位字母数字串）
    const em = html.match(/encryptedPhotos\s*=\s*'([^']*)'/);
    if (em) {
      const km = html.match(/["']([A-Za-z0-9]{16})["']/);
      if (km) {
        try {
          const key = Convert.encodeUtf8(km[1]);
          const plain = new Uint8Array(Convert.decryptAesCbc(Convert.decodeBase64(em[1]), key, key));
          const text = Convert.decodeUtf8(this.unpad(plain).slice().buffer);
          const list = JSON.parse(text);
          let pv = "20220724";
          const pvm = html.match(/photo_version\s*=\s*'(\d+)'/);
          if (pvm) pv = pvm[1];
          for (let i = 0; i < list.length; i++) {
            const it = list[i];
            let u = this.fixImg(it && (it.img_url || it.url), false);
            if (!u) continue;
            u += (u.indexOf("?") >= 0 ? "&" : "?") + "v=" + pv + "#jiami";
            out.push(u);
          }
        } catch (e) { /* 解密失败则走 DOM 分支 */ }
      }
      if (out.length) return out;
    }
    const doc = new HtmlDocument(html);
    // 2) 当前站点： #cp_img img[data-r-src]（图片均为 AES 密文）
    const nodes = doc.querySelectorAll("#cp_img img");
    for (let i = 0; i < nodes.length; i++) {
      const src = nodes[i].attributes["data-r-src"];
      if (!src) continue;
      const u = this.fixImg(src, false);
      if (u) out.push(u + "#jiami");
    }
    if (out.length) return out;
    // 3) 纯静态图（未加密）
    const imgs = doc.querySelectorAll(".content-img");
    for (let i = 0; i < imgs.length; i++) {
      const el = imgs[i];
      const cls = String(el.attributes["class"] || "");
      const src = cls.indexOf("lazy_img") >= 0 ? (el.attributes["data-original"] || el.attributes.src || "") : (el.attributes.src || "");
      if (!src) continue;
      const u = this.fixImg(src, false);
      if (u && out.indexOf(u) < 0) out.push(u);
    }
    return out;
  }

  async loadEp(comicId, epId) {
    const bookPath = String(comicId || "").charAt(0) === "/" ? String(comicId) : this.bookId(comicId);
    const html = await this.get("/chapter/" + epId, this.base + (bookPath || "/"));
    const images = this.parseChapterImages(html);
    if (!images.length) {
      if (html.indexOf("如果你看到这个讯息") >= 0) throw "站点要求人机验证，请稍后再试 (chapter " + epId + ")";
      throw "章节页未找到图片 (chapter " + epId + ")";
    }
    return { images: images };
  }

  imageConfig(url) {
    const s = String(url || "");
    const enc = s.indexOf("#jiami") >= 0;
    const cfg = { url: enc ? s.replace(/#jiami$/, "") : s, headers: { "User-Agent": this.ua } };
    if (enc) {
      const key = Convert.encodeUtf8(this.imgKey);
      cfg.onResponse = (buffer) => {
        const plain = this.unpad(new Uint8Array(Convert.decryptAesCbc(buffer, key, key)));
        return plain.slice().buffer;
      };
    }
    return cfg;
  }

  comic = {
    loadInfo: async (id) => await this.loadInfo(id),
    loadEp: async (comicId, epId) => await this.loadEp(comicId, epId),
    onImageLoad: (url, comicId, epId) => this.imageConfig(url)
  }
}
