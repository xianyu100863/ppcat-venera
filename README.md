# 皮皮喵 PPcat → VeneraX 漫画源库

把皮皮喵（`com.gentle.ppcat` 0.9.0）的规则仓库转成 Venera / VeneraX 能读的 `ComicSource` 脚本。
规则来源：`AcgLibrary/ppcat_store`、`ghostgzt/ppcat`、`hgz-x/ppcat_store` 等 5 路合并去重。

## 源库地址（VeneraX → 源库 → 添加源库）

推荐（36 条，脚本最轻、最可能跑通）：

```
https://raw.githubusercontent.com/xianyu100863/ppcat-venera/main/index_recommended.json
```

全部 520 条：

```
https://raw.githubusercontent.com/xianyu100863/ppcat-venera/main/index.json
```

国内直连 raw 不稳时，把上面地址前面加 `https://gh-proxy.com/`：

```
https://gh-proxy.com/https://raw.githubusercontent.com/xianyu100863/ppcat-venera/main/index_recommended.json
```

或走 jsDelivr 镜像：

```
https://cdn.jsdelivr.net/gh/xianyu100863/ppcat-venera@main/index_recommended.json
```

> 源库目录里的 `fileName` 是相对索引文件解析的，所以上面任意一个索引地址都能自动取到同目录的 `.js`。

## 文件

- `*.js` —— 每条规则一个 VeneraX `ComicSource` 脚本，内嵌 ppcat 规则解释运行时 `_PP`（单文件 30–76 KB，平均 45 KB）
- `index.json` —— 全部 520 条
- `index_recommended.json` —— 36 条（A 纯规则 14 + B 轻脚本 22）

## 分层（`index.json` 的 description 里也有标注）

| 层 | 数量 | 含义 |
|----|------|------|
| A 纯规则 | 14 | 不含 JS、不含 `java.*`，运行时可直接解释，成功率最高 |
| B 轻脚本 | 22 | 只用 `@js:` 做字符串后处理或 `java.base64/md5` 等纯函数，详情页可能不全 |
| C 需 JS 环境 | 484 | 依赖皮皮喵专有的同步网络函数 `java.ajax / getString / requestData / @PostJson` 等；Venera 的异步 `Network` 塞不进同步脚本，多数只能搜到列表 |

## 已知问题

- 站点经常换域名、加 Cloudflare / JS 挑战，源能不能用最终以 VeneraX 实测为准。
- 36 条推荐源里已实测能连通（HTTP 200）的只有 9 条：CC漫画12、TuHao漫画(PC)、冰氪漫画、多多漫画、快看漫画、掌阅漫画(PC)、梦游漫画、漫画吧(PC)、漫画芯。
- 未授权站点、部分成人向，建议私有仓库自用。

## 许可

规则内容版权归各站点与原作者（ghostgzt / ppcat、AcgLibrary/ppcat_store）所有，本仓库仅作格式转换与格式整理。
