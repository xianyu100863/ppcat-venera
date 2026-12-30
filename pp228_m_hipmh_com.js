// ppcat(皮皮喵) 转 VeneraX 漫画源 | tier=C | source=嬉皮漫画
// generated for Venera / VeneraX, minAppVersion 1.6.0
var _PP = (function () {
var DEFAULT_UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
function str(v) {
if (v === null || v === undefined) return "";
if (Array.isArray(v)) {
var a = [];
for (var i = 0; i < v.length; i++) { var s = str(v[i]); if (s !== "") a.push(s); }
return a.join("\n");
}
if (typeof v === "object") {
if (typeof v.text === "string") return v.text;
if (typeof v.plainText === "string") return v.plainText;
try { return JSON.stringify(v); } catch (e) { return ""; }
}
return String(v);
}
function trim(s) { return String(s == null ? "" : s).replace(/^[\s\u3000]+|[\s\u3000]+$/g, ""); }
function origin(base) {
var m = /^(https?:\/\/[^\/]+)/i.exec(base || "");
return m ? m[1] : "";
}
function resolve(base, u) {
u = trim(u || "");
if (!u) return "";
if (/^https?:\/\//i.test(u)) return u;
if (u.indexOf("//") === 0) return "https:" + u;
// already contains a scheme like data: / magnet:
if (/^[a-z][a-z0-9+.\-]+:/i.test(u)) return u;
var o = origin(base);
if (u.charAt(0) === "/") return o + u;
var b = String(base || "").replace(/[?#].*$/, "");
if (b.charAt(b.length - 1) !== "/") b = b.replace(/[^\/]*$/, "");
return b + u;
}
function fillTemplate(tpl, key, page) {
if (!tpl) return "";
var s = String(tpl);
s = s.replace(/\{\{([^{}]*)\}\}/g, function (m, expr) {
var e = trim(expr);
if (e === "key" || e === "keyword") return encodeURIComponent(key);
if (e === "page") return String(page);
if (/^[0-9A-Za-z_+\-*\/().\s]+$/.test(e)) {
try {
var expr = e.replace(/searchKey/g, "key").replace(/searchPage/g, "page");
var fn = new Function("key", "page", '"use strict";return (' + expr + ");");
var v = fn(key, page);
if (v !== undefined && v !== null && typeof v !== "object") return String(v);
} catch (err) { }
}
return "";
});
s = s.replace(/searchKey/g, encodeURIComponent(key));
s = s.replace(/searchPage/g, String(page));
return s;
}
function buildHeaders(rule, base) {
var h = {};
if (rule.headers && typeof rule.headers === "object") {
for (var k in rule.headers) { if (Object.prototype.hasOwnProperty.call(rule.headers, k)) h[k] = String(rule.headers[k]); }
}
if (typeof rule.header === "string") {
var lines = rule.header.split(/\r?\n/);
for (var i = 0; i < lines.length; i++) {
var line = lines[i], p = line.indexOf(":");
if (p > 0) {
var hk = trim(line.slice(0, p)), hv = trim(line.slice(p + 1));
if (hk) h[hk] = hv;
}
}
}
var ua = rule.httpUserAgent;
if (ua) h["User-Agent"] = ua;
if (!h["User-Agent"] && !h["user-agent"]) h["User-Agent"] = DEFAULT_UA;
if (!h["Referer"] && !h["referer"] && base) h["Referer"] = base;
return h;
}
function jsonPath(root, path) {
var p = trim(path);
if (p === "$" || p === "") return [root];
if (p.charAt(0) === "$") p = p.slice(1);
var cur = [root];
var re = /(\.\*)|(\.[A-Za-z0-9_$\-\u4e00-\u9fa5]+)|(\[[^\]]*\])/g;
var m;
while ((m = re.exec(p)) !== null) {
var seg = m[0], next = [];
for (var ci = 0; ci < cur.length; ci++) {
var node = cur[ci];
if (node === null || node === undefined) continue;
if (seg === ".*") {
if (Array.isArray(node)) { for (var j = 0; j < node.length; j++) next.push(node[j]); }
else if (typeof node === "object") { for (var kk in node) next.push(node[kk]); }
} else if (seg.charAt(0) === ".") {
var key = seg.slice(1);
if (Array.isArray(node)) {
for (var a = 0; a < node.length; a++) {
var it = node[a];
if (it && typeof it === "object" && Object.prototype.hasOwnProperty.call(it, key)) next.push(it[key]);
}
} else if (typeof node === "object" && Object.prototype.hasOwnProperty.call(node, key)) {
next.push(node[key]);
}
} else {
var inner = trim(seg.slice(1, -1));
if (inner === "*") {
if (Array.isArray(node)) { for (var b = 0; b < node.length; b++) next.push(node[b]); }
else if (node && typeof node === "object") { for (var k2 in node) next.push(node[k2]); }
} else if (/^-?\d+$/.test(inner)) {
var idx = parseInt(inner, 10);
if (Array.isArray(node)) {
if (idx < 0) idx = node.length + idx;
if (idx >= 0 && idx < node.length) next.push(node[idx]);
}
} else if (/^['"].*['"]$/.test(inner)) {
var k3 = inner.slice(1, -1);
if (node && typeof node === "object" && Object.prototype.hasOwnProperty.call(node, k3)) next.push(node[k3]);
}
}
}
cur = next;
}
return cur;
}
function shorthand(sel) {
var m = /^(class|tag|id)\./.exec(sel);
if (!m) return { css: sel, idx: null };
var kind = m[1];
var parts = sel.slice(kind.length + 1).split(".");
var idx = null;
if (parts.length > 1 && /^-?\d+$/.test(parts[parts.length - 1])) idx = parseInt(parts.pop(), 10);
if (!parts.length) return { css: sel, idx: null };
if (kind === "class") return { css: "." + parts.join("."), idx: idx };
if (kind === "tag") return { css: parts.join("."), idx: idx };
return { css: "#" + parts.join("."), idx: idx };
}
function select(root, sel) {
sel = trim(sel);
if (!sel) return root === null || root === undefined ? [] : [root];
if (root === null || root === undefined) return [];
if (sel.charAt(0) === "$") return jsonPath(root, sel);
var doc = root;
if (typeof doc === "string") doc = new HtmlDocument(doc);
if (!doc || typeof doc.querySelectorAll !== "function") return [];
var sh = shorthand(sel);
if (sh.css === "") return [doc];
var els = [];
try { els = doc.querySelectorAll(sh.css) || []; } catch (e) { els = []; }
els = Array.prototype.slice.call(els);
if (sh.idx !== null) {
var i = sh.idx < 0 ? els.length + sh.idx : sh.idx;
return (i >= 0 && i < els.length) ? [els[i]] : [];
}
return els;
}
function extract(node, tok) {
if (node === null || node === undefined) return [];
tok = trim(tok);
if (tok === "") return [node];
if (tok === "text") {
var t = (typeof node === "object" && typeof node.text === "string") ? node.text : str(node);
return [trim(t)];
}
if (tok === "textNodes") {
try {
var ns = node.nodes || node.textNodes || [];
var buf = "";
for (var i = 0; i < ns.length; i++) if (ns[i] && ns[i].text != null) buf += trim(ns[i].text);
return [buf];
} catch (e) { return [typeof node.text === "string" ? node.text : ""]; }
}
if (tok === "html") return [typeof node.innerHTML === "string" ? node.innerHTML : ""];
if (tok === "all") return [typeof node.outerHTML === "string" ? node.outerHTML : (typeof node.innerHTML === "string" ? node.innerHTML : "")];
if (/^(href|src|content|alt|title|value|data-src|data-original|data-url|data-echo|data-lazy-src)$/.test(tok) || tok.indexOf("attr:") === 0) {
var name = tok.indexOf("attr:") === 0 ? tok.slice(5) : tok;
var attrs = (node && node.attributes) || {};
var v = attrs[name];
if (v === undefined || v === null) {
// some attrs come back in camelCase or arrays
v = attrs[name.toLowerCase()];
}
return [v === undefined || v === null ? "" : String(v)];
}
// otherwise: selector chain applied to element
return select(node, tok);
}
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function utf8Bytes(s) {
var out = [], i, c;
s = String(s == null ? "" : s);
for (i = 0; i < s.length; i++) {
c = s.charCodeAt(i);
if (c < 0x80) out.push(c);
else if (c < 0x800) { out.push(0xC0 | (c >> 6), 0x80 | (c & 63)); }
else if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length) {
var c2 = s.charCodeAt(++i);
var cp = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00);
out.push(0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
} else { out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
}
return out;
}
function fromUtf8(bytes) {
var s = "", i = 0, c;
while (i < bytes.length) {
c = bytes[i++];
if (c < 0x80) s += String.fromCharCode(c);
else if (c >= 0xF0) { var cp = ((c & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63); cp -= 0x10000; s += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 1023)); }
else if (c >= 0xE0) s += String.fromCharCode(((c & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
else s += String.fromCharCode(((c & 31) << 6) | (bytes[i++] & 63));
}
return s;
}
function b64enc(s, urlsafe) {
var b = typeof s === "string" ? utf8Bytes(s) : (s || []);
var out = "", i;
for (i = 0; i < b.length; i += 3) {
var n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0);
out += B64.charAt((n >> 18) & 63) + B64.charAt((n >> 12) & 63) + (i + 1 < b.length ? B64.charAt((n >> 6) & 63) : "=") + (i + 2 < b.length ? B64.charAt(n & 63) : "=");
}
if (urlsafe) out = out.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
return out;
}
function b64dec(s) {
s = String(s == null ? "" : s).replace(/[\s\r\n]/g, "").replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
var bytes = [], i, buf = 0, bits = 0;
for (i = 0; i < s.length; i++) {
var v = B64.indexOf(s.charAt(i));
if (v < 0) continue;
buf = (buf << 6) | v; bits += 6;
if (bits >= 8) { bits -= 8; bytes.push((buf >> bits) & 0xFF); }
}
return fromUtf8(bytes);
}
function hexOf(bytes) { var h = ""; for (var i = 0; i < bytes.length; i++) { var t = bytes[i].toString(16); h += t.length < 2 ? "0" + t : t; } return h; }
function bytesOfHex(h) { h = String(h || ""); var o = []; for (var i = 0; i + 1 < h.length; i += 2) o.push(parseInt(h.substr(i, 2), 16)); return o; }
function md5(s) {
var bytes = utf8Bytes(String(s == null ? "" : s));
bytes.push(0x80);
while (bytes.length % 64 !== 56) bytes.push(0);
var lenBits = utf8Bytes(String(s == null ? "" : s)).length * 8;
var lo = lenBits >>> 0, hi = Math.floor(lenBits / 4294967296) >>> 0;
bytes.push(lo & 255, (lo >>> 8) & 255, (lo >>> 16) & 255, (lo >>> 24) & 255, hi & 255, (hi >>> 8) & 255, (hi >>> 16) & 255, (hi >>> 24) & 255);
var S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
var K = [], i;
for (i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
var a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
for (var off = 0; off < bytes.length; off += 64) {
var M = [];
for (i = 0; i < 16; i++) M[i] = (bytes[off + i * 4]) | (bytes[off + i * 4 + 1] << 8) | (bytes[off + i * 4 + 2] << 16) | (bytes[off + i * 4 + 3] << 24);
var A = a0, B = b0, C = c0, D = d0;
for (i = 0; i < 64; i++) {
var F, g;
if (i < 16) { F = (B & C) | (~B & D); g = i; }
else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
else { F = C ^ (B | ~D); g = (7 * i) % 16; }
F = (F + A + K[i] + M[g]) | 0;
A = D; D = C; C = B;
var sh = S[(i >> 4) * 4 + (i % 4)];
B = (B + ((F << sh) | (F >>> (32 - sh)))) | 0;
}
a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
}
var r = [];
[a0, b0, c0, d0].forEach(function (x) { for (var k = 0; k < 4; k++) r.push((x >>> (k * 8)) & 255); });
return hexOf(r);
}
function sha256(s) {
var bytes = utf8Bytes(String(s == null ? "" : s));
var K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
var bitLen = bytes.length * 8;
bytes.push(0x80);
while (bytes.length % 64 !== 56) bytes.push(0);
bytes.push(0, 0, 0, 0, (bitLen >>> 24) & 255, (bitLen >>> 16) & 255, (bitLen >>> 8) & 255, bitLen & 255);
function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
for (var off = 0; off < bytes.length; off += 64) {
var w = [];
for (var i = 0; i < 16; i++) w[i] = (bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3];
for (i = 16; i < 64; i++) {
var s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
var s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
}
var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
for (i = 0; i < 64; i++) {
var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25), ch = (e & f) ^ (~e & g);
var t1 = (h + S1 + ch + K[i] + w[i]) | 0;
var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22), maj = (a & b) ^ (a & c) ^ (b & c);
var t2 = (S0 + maj) | 0;
h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
}
H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
}
var out = [];
for (i = 0; i < 8; i++) out.push((H[i] >>> 24) & 255, (H[i] >>> 16) & 255, (H[i] >>> 8) & 255, H[i] & 255);
return hexOf(out);
}
var _java = {
log: function () { },
toast: function () { },
base64: function (s) { return b64enc(String(s == null ? "" : s)); },
base64Encode: function (s) { return b64enc(String(s == null ? "" : s)); },
base64Decode: function (s) { return b64dec(s); },
btoa: function (s) { return b64enc(String(s == null ? "" : s)); },
atob: function (s) { return b64dec(s); },
md5: function (s) { return md5(s); },
md5Encode: function (s) { return md5(s); },
md5Encode16: function (s) { return md5(s).substr(8, 16); },
strToHex: function (s) { return hexOf(utf8Bytes(String(s == null ? "" : s))); },
hexToStr: function (h) { return fromUtf8(bytesOfHex(h)); },
hexToString: function (h) { return fromUtf8(bytesOfHex(h)); },
digestHex: function (s, algo) {
algo = String(algo || "md5").toLowerCase();
if (algo === "sha256" || algo === "sha-256") return sha256(s);
if (algo === "sha1" || algo === "sha-1") { return "?"; }
return md5(s);
},
encodeURI: function (s) { return encodeURIComponent(String(s == null ? "" : s)); },
encodeURIComponent: function (s) { return encodeURIComponent(String(s == null ? "" : s)); },
getCookie: function () { return ""; },
putCookie: function () { },
// network helpers cannot be synchronous in Venera: signal clearly
ajax: function () { throw new Error("ppcat-java-ajax-unsupported"); },
getString: function () { throw new Error("ppcat-java-getString-unsupported"); },
getdirecturl: function () { throw new Error("ppcat-java-getdirecturl-unsupported"); },
curl: function () { throw new Error("ppcat-java-curl-unsupported"); },
getHostObj: function () { throw new Error("ppcat-java-getHostObj-unsupported"); },
fns: {}
};
function runScript(code, result, baseUrl, page, key) {
try {
var runner = new Function("result", "java", "baseUrl", "page", "key", "__code", "return eval(__code);");
return runner(result, _java, baseUrl || "", page, key, code);
} catch (e) { return undefined; }
}
function splitTop(s, sep) {
var out = [], depth = 0, cur = "";
for (var i = 0; i < s.length; i++) {
var c = s.charAt(i);
if (c === "(" || c === "[" || c === "{") depth++;
else if (c === ")" || c === "]" || c === "}") depth = Math.max(0, depth - 1);
if (depth === 0 && s.substr(i, sep.length) === sep) { out.push(cur); cur = ""; i += sep.length - 1; continue; }
cur += c;
}
out.push(cur);
return out;
}
function splitAlt(s) {
var out = [], cur = "", depth = 0, inre = false;
for (var i = 0; i < s.length; i++) {
var c = s.charAt(i);
if (c === "#") { inre = !inre; cur += c; continue; }
if (!inre) {
if (c === "(" || c === "[" || c === "{") depth++;
else if (c === ")" || c === "]" || c === "}") depth = Math.max(0, depth - 1);
if (depth === 0 && c === "|") {
if (s.charAt(i + 1) === "|") i++;
out.push(cur); cur = ""; continue;
}
}
cur += c;
}
out.push(cur);
return out;
}
function postOf(rule) {
var i = rule.indexOf("##");
if (i >= 0) {
var parts = rule.split("##");
return { core: parts[0], pat: parts[1] || "", repl: parts.length > 2 ? parts[2] : "", two: true };
}
var j = rule.indexOf("#");
if (j > 0) {
var rest = rule.slice(j + 1);
var k = rest.indexOf("#");
// ppcat single-hash regex: #pattern#replacement (replacement optional)
if (k >= 0) return { core: rule.slice(0, j), pat: rest.slice(0, k), repl: rest.slice(k + 1), two: false };
return { core: rule.slice(0, j), pat: rest, repl: "", two: false };
}
return { core: rule, pat: "", repl: "", two: false };
}
function applyPost(s, pat, repl) {
if (!pat) return s;
try {
var re = new RegExp(pat, "g");
return s.replace(re, repl === undefined || repl === null ? "" : repl);
} catch (e) { return s; }
}
function isExtractToken(tok) {
tok = trim(tok);
return tok === "text" || tok === "textNodes" || tok === "html" || tok === "all" ||
/^(href|src|content|alt|title|value|data-src|data-original|data-url|data-echo|data-lazy-src)$/.test(tok) ||
tok.indexOf("attr:") === 0;
}
function runBranchNodes(root, branch) {
var tokens = splitTopChar(branch, "@");
var nodes, start = 1;
if (isExtractToken(tokens[0])) { nodes = [root]; start = 0; }
else nodes = select(root, tokens[0]);
for (var i = start; i < tokens.length; i++) {
var tok = tokens[i];
var next = [];
for (var j = 0; j < nodes.length; j++) {
var r = extract(nodes[j], tok);
for (var k = 0; k < r.length; k++) next.push(r[k]);
}
nodes = next;
if (!nodes.length) break;
}
return nodes;
}
function flattenOneLevel(nodes) {
var out = [];
for (var i = 0; i < nodes.length; i++) {
if (Array.isArray(nodes[i])) {
for (var j = 0; j < nodes[i].length; j++) out.push(nodes[i][j]);
} else out.push(nodes[i]);
}
return out;
}
function evalNodes(rule, root) {
if (!rule) return [];
rule = trim(rule);
if (!rule) return [];
if (/^\$[\s]/.test(rule)) {
var rv0 = runScript(rule.slice(1), typeof root === "string" ? root : str(root), "", 1, "");
if (Array.isArray(rv0)) return rv0;
if (typeof rv0 === "string") return rv0.split("\n").map(trim).filter(function (x) { return x !== ""; });
return [];
}
var post = postOf(rule);
var branches = splitAlt(post.core);
for (var bi = 0; bi < branches.length; bi++) {
var nodes = [];
var ands = splitTop(branches[bi], "&&");
for (var ai = 0; ai < ands.length; ai++) {
var segs = splitTop(ands[ai], "@js:");
var ns = runBranchNodes(root, segs[0]);
if (segs.length > 1) {
var codeN = segs.slice(1).join("@js:");
var rvN = runScript(codeN, typeof root === "string" ? root : str(root), "", 1, "");
if (Array.isArray(rvN)) ns = rvN;
else if (typeof rvN === "string" && rvN !== "") ns = rvN.split("\n");
}
nodes = nodes.concat(ns);
}
nodes = flattenOneLevel(nodes);
var nonEmpty = 0;
for (var i = 0; i < nodes.length; i++) {
var nd = nodes[i];
if (nd == null) continue;
if (typeof nd === "string" && trim(nd) === "") continue;
nonEmpty++;
}
if (nonEmpty > 0) return nodes;
}
return [];
}
function templateStr(t, root) {
var obj = root;
if (typeof obj === "string") { var pj = parseJsonMaybe(obj); if (pj !== null) obj = pj; }
return String(t).replace(/\{\{([^{}]+)\}\}|\{([^{}]+)\}/g, function (m, e1, e2) {
var e = trim(e1 !== undefined ? e1 : e2);
if (e.charAt(0) === "$") {
try {
var vals = jsonPath(obj, e);
return vals.length ? str(vals[0]) : "";
} catch (err) { return ""; }
}
return m;
});
}
function evalString(rule, root) {
if (!rule) return "";
rule = trim(rule);
if (!rule) return "";
if (/^\$[\s]/.test(rule)) {
var rvS = runScript(rule.slice(1), typeof root === "string" ? root : str(root), "", 1, "");
return rvS === undefined || rvS === null ? "" : trim(str(rvS));
}
var post = postOf(rule);
var branches = splitAlt(post.core);
var result = "";
for (var bi = 0; bi < branches.length; bi++) {
var ands = splitTop(branches[bi], "&&");
var parts = [];
for (var ai = 0; ai < ands.length; ai++) {
var segs = splitTop(ands[ai], "@js:");
var nodes = runBranchNodes(root, segs[0]);
var s = "";
if (/\{\s*\$\.[^{}]*\}/.test(segs[0])) {
s = trim(templateStr(segs[0], root));
} else {
for (var i = 0; i < nodes.length; i++) {
var one = trim(str(nodes[i]));
if (one !== "") s = s === "" ? one : (s + "\n" + one);
}
}
if (segs.length > 1) {
var code = segs.slice(1).join("@js:");
var rv = runScript(code, s, "", 1, "");
if (rv !== undefined && rv !== null) s = str(rv);
else if (trim(segs[0]) === "") s = "";
}
if (s !== "") parts.push(s);
}
result = parts.join("\n");
if (result !== "") break;
}
if (post.pat) result = applyPost(result, post.pat, post.repl);
return trim(result);
}
function parseJsonMaybe(text) {
var t = trim(text);
if (!t) return null;
if (t.charAt(0) !== "{" && t.charAt(0) !== "[") return null;
try { return JSON.parse(t); } catch (e) { return null; }
}
function Rule(rule) { this.rule = rule; }
Rule.prototype.base = function () { return (this.rule.bookSourceUrl || "").replace(/\/+$/, ""); };
Rule.prototype.headers = function () { return buildHeaders(this.rule, this.base()); };
function splitTopChar(s, ch) {
var out = [], cur = "", depth = 0, q = "";
for (var i = 0; i < s.length; i++) {
var c = s.charAt(i);
if (q) { cur += c; if (c === q && s.charAt(i - 1) !== "\\") q = ""; continue; }
if (c === '"' || c === "'") { q = c; cur += c; continue; }
if (c === "{" || c === "[" || c === "(") depth++;
else if (c === "}" || c === "]" || c === ")") depth = Math.max(0, depth - 1);
if (depth === 0 && c === ch) { out.push(cur); cur = ""; continue; }
cur += c;
}
out.push(cur);
return out;
}
Rule.prototype._searchParts = function (kw, page) {
var tpl = this.rule.ruleSearchUrl || "";
var parts = splitTopChar(tpl, "@");
var path = parts[0] || "";
var query = "";
var headers = {};
for (var i = 1; i < parts.length; i++) {
var p = trim(parts[i]);
if (/^Header\s*:/i.test(p)) {
var raw = p.slice(p.indexOf(":") + 1).trim();
try {
raw = raw.replace(/\bthisPage\b/g, JSON.stringify(origin(this.base()) + "/")).replace(/\bhost\b/g, JSON.stringify(origin(this.base())));
var obj = JSON.parse(raw.replace(/([{,]\s*)([A-Za-z0-9_-]+)\s*:/g, '$1"$2":').replace(/'/g, '"'));
for (var k in obj) headers[k] = String(obj[k]);
} catch (e) { }
} else if (/^(NoFetch|PostJson|WebView)/i.test(p)) {
// unsupported options: ignored (documented limitation)
} else if (p && query === "" && p.indexOf("=") >= 0) {
query = p;
}
}
var u = path + (query ? (path.indexOf("?") >= 0 ? "&" : "?") + query : "");
u = fillTemplate(u, kw, page);
return { url: resolve(this.base() + "/", u), headers: headers };
};
Rule.prototype.searchUrl = function (kw, page) { return this._searchParts(kw, page).url; };
Rule.prototype.findLines = function () {
var raw = this.rule.ruleFindUrl || "";
var lines = raw.split(/\r?\n/), out = [];
for (var i = 0; i < lines.length; i++) {
var line = trim(lines[i]);
if (!line) continue;
var p = line.indexOf("::");
if (p < 0) { out.push({ name: "全部", tpl: line }); continue; }
out.push({ name: trim(line.slice(0, p)), tpl: line.slice(p + 2) });
}
return out;
};
Rule.prototype.kind = function (kind) {
// kind: search | find.  find falls back to search fields when not defined
var pre = kind === "find" ? "ruleFind" : "ruleSearch";
var alt = "ruleSearch";
var r = this.rule;
var names = ["List", "Name", "CoverUrl", "NoteUrl", "Author", "Kind", "Introduce"];
var out = {};
for (var i = 0; i < names.length; i++) {
var v = r[pre + names[i]];
if (!v && kind === "find") v = r[alt + names[i]];
out[names[i]] = v || "";
}
return { list: out.List, name: out.Name, cover: out.CoverUrl, url: out.NoteUrl, author: out.Author, kind: out.Kind, intro: out.Introduce };
};
Rule.prototype.request = async function (url, method, body, extraHeaders) {
var h = this.headers();
if (extraHeaders) for (var k in extraHeaders) h[k] = extraHeaders[k];
if (!method || method === "GET") {
var res = await Network.get(url, h);
return res.body || "";
}
var res2 = await Network.post(url, h, body);
return res2.body || "";
};
Rule.prototype.makeItems = async function (kind, html, baseForItem) {
var f = this.kind(kind);
var root = html;
var listRule = trim(f.list);
var json = parseJsonMaybe(html);
if (json !== null && (listRule.charAt(0) === "$" || root === html)) root = json;
var nodes = evalNodes(listRule, root);
if (!nodes.length && root !== html) nodes = evalNodes(listRule, html);
var out = [];
for (var i = 0; i < nodes.length; i++) {
var node = nodes[i];
var title = this.fieldOn(node, f.name, baseForItem);
if (!title) continue;
var cover = this.fieldOn(node, f.cover, baseForItem);
var url = this.fieldOn(node, f.url, baseForItem);
var author = this.fieldOn(node, f.author, baseForItem);
var kindv = this.fieldOn(node, f.kind, baseForItem);
var intro = this.fieldOn(node, f.intro, baseForItem);
if (cover) cover = resolve(baseForItem || (this.base() + "/"), cover);
if (url) url = resolve(baseForItem || (this.base() + "/"), url);
var tags = [];
if (kindv) tags = kindv.split(/[\s,\/|、]+/).filter(function (t) { return !!t; });
out.push(new Comic({
id: url || (id0(this, title, baseForItem)),
title: title,
subTitle: author,
cover: cover,
tags: tags,
description: intro
}));
}
return out;
};
function id0(rule, title, baseForItem) {
if (baseForItem) return baseForItem + "#" + encodeURIComponent(title);
return rule.base() + "/#" + encodeURIComponent(title);
}
Rule.prototype.fieldOn = function (node, ruleStr, baseForItem) {
if (!ruleStr) return "";
return evalString(ruleStr, node);
};
Rule.prototype.search = async function (kw, page) {
var sp = this._searchParts(kw, page);
var url = sp.url;
if (!url) return { comics: [], maxPage: 1 };
var html = await this.request(url, null, null, sp.headers);
var comics = await this.makeItems("search", html, url);
return { comics: comics, maxPage: comics.length ? 999 : 1 };
};
Rule.prototype.find = async function (tpl, page) {
var u = fillTemplate(tpl, "", page);
u = resolve(this.base() + "/", u);
var html = await this.request(u);
var comics = await this.makeItems("find", html, u);
return { comics: comics, maxPage: comics.length ? 999 : 1 };
};
Rule.prototype.bookInfo = async function (id) {
var res = await Network.get(id, this.headers());
var html = res.body || "";
var r = this.rule;
var json = parseJsonMaybe(html);
var root = (json !== null && trim(r.ruleBookName || "").charAt(0) === "$") ? json : html;
var name = evalString(r.ruleBookName || r.ruleSearchName || "", root);
var cover = evalString(r.ruleCoverUrl || r.ruleBookCoverUrl || r.ruleSearchCoverUrl || "", root);
var author = evalString(r.ruleBookAuthor || r.ruleSearchAuthor || "", root);
var intro = evalString(r.ruleIntroduce || r.ruleBookIntroduce || r.ruleSearchIntroduce || "", root);
var kind = evalString(r.ruleBookKind || r.ruleSearchKind || "", root);
if (cover) cover = resolve(this.base() + "/", cover);
// chapters
var chUrl = evalString(r.ruleChapterUrl || "", root);
var chHtml = html, chRoot = root, chBase = id;
if (chUrl) {
chUrl = resolve(id, chUrl) || resolve(this.base() + "/", chUrl);
if (chUrl && chUrl !== id) {
try {
var r2 = await Network.get(chUrl, this.headers());
chHtml = r2.body || "";
chBase = chUrl;
var j2 = parseJsonMaybe(chHtml);
chRoot = (j2 !== null && trim(r.ruleChapterList || "").charAt(0) === "$") ? j2 : chHtml;
} catch (e) { }
}
} else {
var lr0 = trim(r.ruleChapterList || "").replace(/^-/, "");
chRoot = (json !== null && lr0.charAt(0) === "$") ? json : chHtml;
}
var chapters = {};
var listRule = trim(r.ruleChapterList || "");
var rev = false;
if (/^-/.test(listRule)) { rev = true; listRule = listRule.slice(1); }
if (/\s+reverse\b/.test(listRule)) { rev = true; listRule = listRule.replace(/\s+reverse\b/, ""); }
var nodes = evalNodes(listRule, chRoot);
for (var i = 0; i < nodes.length; i++) {
var node = nodes[i];
var cname = evalString(r.ruleChapterName || "", node);
var curl = evalString(r.ruleContentUrl || r.ruleChapterUrlAttr || "", node);
if (curl) curl = resolve(chBase || id, curl);
if (!curl) curl = id + "#ch" + i;
if (!cname) cname = "第" + (i + 1) + "话";
chapters[curl] = cname;
}
if (rev) {
var revMap = {};
var keys = Object.keys(chapters).reverse();
for (var k = 0; k < keys.length; k++) revMap[keys[k]] = chapters[keys[k]];
chapters = revMap;
}
var tags = {};
if (kind) tags["类型"] = kind.split(/[\s,\/|、]+/).filter(function (t) { return !!t; });
return new ComicDetails({
title: name || "未知",
cover: cover,
subTitle: author,
description: intro,
tags: tags,
chapters: chapters
});
};
Rule.prototype.images = async function (comicId, epId) {
var r = this.rule;
var pages = [];
var url = epId, guard = 0;
while (url && guard < 8) {
guard++;
var res = await Network.get(url, this.headers());
var html = res.body || "";
var json = parseJsonMaybe(html);
var root = (json !== null && trim(r.ruleBookContent || "").charAt(0) === "$") ? json : html;
var nodes = evalNodes(r.ruleBookContent || r.ruleContentUrl || "", root);
for (var i = 0; i < nodes.length; i++) {
var u = trim(str(nodes[i]));
if (!u) continue;
if (!/^https?:\/\//i.test(u) && !/^data:/.test(u)) u = resolve(url, u);
pages.push(u);
}
var nextRule = r.ruleContentUrlNext || "";
if (!nextRule) break;
var nextUrl = evalString(nextRule, root);
if (!nextUrl) break;
nextUrl = resolve(url, nextUrl);
if (nextUrl === url) break;
url = nextUrl;
}
return { images: pages };
};
return {
str: str,
resolve: resolve,
fillTemplate: fillTemplate,
evalString: evalString,
evalNodes: evalNodes,
Rule: Rule
};
})();

class PP228 extends ComicSource {
  name = "嬉皮漫画"
  key = "pp228_m_hipmh_com"
  version = "1.0.0"
  minAppVersion = "1.6.0"
  url = ""
  _r = new _PP.Rule({"bookSourceName": "嬉皮漫画", "bookSourceUrl": "https://m.hipmh.com", "ruleSearchUrl": "https://hipapi1.s3file.top/v1/search?q=searchKey&page=searchPage&page_size=20", "ruleFindUrl": "推荐::/popularity?page=searchPage\n国漫::https://hipapi1.s3file.top/v1/mangas?category=2&sort=updated&page=searchPage&per_page=18\n韩漫::https://hipapi1.s3file.top/v1/mangas?category=1&sort=updated&page=searchPage&per_page=18\n武侠::https://hipapi1.s3file.top/v1/mangas?genre=39&sort=updated&page=searchPage&per_page=18\n系统::https://hipapi1.s3file.top/v1/mangas?genre=67&sort=updated&page=searchPage&per_page=18\n冒险::https://hipapi1.s3file.top/v1/mangas?genre=38&sort=updated&page=searchPage&per_page=18\n异能::https://hipapi1.s3file.top/v1/mangas?genre=51&sort=updated&page=searchPage&per_page=18\n剧情::https://hipapi1.s3file.top/v1/mangas?genre=3&sort=updated&page=searchPage&per_page=18\n宫斗::https://hipapi1.s3file.top/v1/mangas?genre=44&sort=updated&page=searchPage&per_page=18\n逆袭::https://hipapi1.s3file.top/v1/mangas?genre=32&sort=updated&page=searchPage&per_page=18\n连载::https://hipapi1.s3file.top/v1/mangas?status=ongoing&sort=updated&page=searchPage&per_page=18\n完结::https://hipapi1.s3file.top/v1/mangas?status=completed&sort=updated&page=searchPage&per_page=18", "httpUserAgent": "-", "ruleSearchList": "$.data.data", "ruleSearchName": "title", "ruleSearchCoverUrl": "vertical_image_url@js:java.getdirecturl('https://cover.s3imgs.top/',result)", "ruleSearchNoteUrl": "https://m.hipmh.com/works/{$.id}", "ruleSearchUpdateTime": "updated_at", "ruleFindList": ".manga-section-item|$.data.items", "ruleFindName": ".manga-card-title@text|title", "ruleFindCoverUrl": "img@src|vertical_image_url@js:java.getdirecturl('https://cover.s3imgs.top/',result)", "ruleFindNoteUrl": "a@href|https://m.hipmh.com/works/{$.mid}", "ruleBookName": "aside@h1@text", "ruleCoverUrl": "aside@img@src", "ruleBookKind": "class.flex flex-wrap gap-2@a@text", "ruleIntroduce": "#d-info-content@p@text", "ruleChapterUrl": "[data-mid]@data-mid@js:'https://hipapi1.s3file.top/v1/manga/chapters?mid='+result+'&page=1&per_page=50&order=desc'", "ruleChapterList": "-$.data.items", "ruleChapterName": "title", "ruleContentUrl": "https://reader.hipmh.top/chapter/{$.hid}", "ruleChapterCoverUrl": "cover_image_url@js:java.getdirecturl('https://cover.s3imgs.top/',result)", "ruleChapterTime": "updated_at", "ruleChapterUrlNext": "@js:\nvar page=baseUrl.match(/&page=(\\d+)/)[1];\nvar next=parseInt(page)+1;\nbaseUrl.replace('&page='+page,'&page='+next)", "ruleContentInit": "[data-api-hid]@data-api-hid@js:fetch('https://hipapi1.s3file.top/v2/chapter?hid='+result).then(function(res){return res.text()})", "ruleBookContent": "$.data.images@js:\nconsole.log(result);\n(function(){\n    var crack;\n    function _0x1afc(){const _0x571b58=['W482e8omWRZdTtb0WP7cIh5yWOm','EZxdHSkZ','aSonWQHu','WQhdP8kXW7O','WQ3dTmkPW4a','W5xcUSo5kG','AXZdHmkY','WP9BWRZdNW','WONdONlcUa','WQJdUWdcQq','W4OHaCk5','oxfzbG','WPStWP3dPq','mf3cLvG','W4BdUhZdGa','yu/cRHm','BbxcGga','W7xdTCk2W6W','W4yhWOlcLq','WO9IWO0','WRVdOCkZW7u','imoAW5eu','W4reW4lcSG','qZVdMCkn','iCoKuNW','eCkTqI4gqSk7bSk6bNb+jG','mKnaW6m','CmojW5f7','WQldHCkRW6q','z3ZcOCo+','BtldOSki','W4tdR3ddGG','W6JdNmkYW40','W6tdTbxcUa','WQddIvqq','emoOWQ5G','CxFcUSoc','jSoZW5lcLG','W4VcJZRdOq','dCkEW79b','W6BdUb4','WOxdN2lcNG','WQlcGmoMea','WOFdL8k8W6q','W5KLEmo/','jCoRWOHH','W7ldO8ks','fwdcS2m','W64saW8AWOTJWQ8ZEfmc','CgK1oW','WOPbrmodl8komCkGWPGeEN8','WPfIs8kE','twRcR8ok','EYvJWQ4','W7BdGCkGW5i','fx5aW6K','W704WOdcSW','eSoDWRHe','oJldU8kwW6NcT8kxuCk7kvO7','eNbsW4W','BMu1oW','WPviuv4','W7pcVSkqAq','W70KWOtcRG','yCkYoqW','W7dcMSouW6y','W7NdUX/cSW','suZdNSkdWPpdPYiP','WRGuW7iP','WRlcNCoYpa','zCkSW4S1','yMdcPCoi','DI/cUxC','tuZcP8ou','WQhcOCoFbq','fmokW4mX','p1tdHJKli3/dPSkJmvSRCq','WPhdJmoOWQtdO1/dRctcQmoUymkydW','rCkygWi','WPKzWP7dPmoiW7VcRSoNwSkLl3NcKa','hmkrW712','WR/dGfmu','vc9PWQW','W4pdU8khW4S','W7/dLb0','WOjKWOBdUW','sJ/dOmkv','W4hcVSo5iW','i3nuaa','sSohW6fb','W67cMSokW60','W7xdNslcSq','WOfgrSofkmknv8kZWPuVD0hcQW','W43dHSov','WQ/cK8oinG','W5mxfW','WRZdSYNcQa','W6NcK8ojW6q','EqRcGG','W5tdHmkCW7G','WQ7dOmoppW','WPZdI3iQ','WOxdRZ3cRa','y8kebcW','W73dHXRcUq','W47cM8kYW7e','WQ1YtSkO','W7pcL8o/WQy','W7iaqmoc','bCoVW6SG','lrpdPSki','W5aICmoJ','yCoLW4HK','W4eyg8ku','omoGWPDt','umo/a2O','jgxcQmo+','tmo7h34','W5tcKshdSCkcW4tcM1jUW53cI8o9','WRFdQHZcPW','smkXbCoP','W6dcKCoQ','pCo8WPnL','pmo3WPjY','W5BdIsJcNW','WOZdG3/cRW','xd/dTCkF','WQyuW6WI','umoQpCoA','W4umc8kn','xaTiWO4','W6dcPmkiFG','WOnpWRfn','W7dcQmoUW4K','FtHOWQO','WRZdOSkjW6i','bSkNW4n6','emoBWR5g','sSoEk8ox','B2K6lG','ECkPcc0','zCk8imoE','W7pdT8k0W6i','WOpcG8ohna','W5FdNJhcJW','W4LdW4/cSq','eYdcUXC','WPPTW6hcN8k6WQ3dLW','W7iWWOv/','lenEW6e','WRFdQG/cVa','WQtdQmk0W7e','i8ooWRDb','CrJcJ2y','BGNcGhm','B1SlgG','W7aTWPlcHq','WRPcw1W','W73dSSklW7m','W7xcRCkgyW','cc3dMmkJ','WRBcGCodpW','wMdcLtm','v8kGjau','jCoFW6pcVa','huFcG8oE','W6NcImooWOu','dXdcNGC','WQu8WQu','tmoulmoE','vv4Jpq','FmknaYG','vd/cKw4','avtcN8od','yXtdJmkQ','ymkQW441cmoWWQhdHSk+pSkri8k1','WOncWRrI','zCkTW4qXc8o3W4xdTCk+g8k1kq','WQ9TW5KPD2FcJ1pdKcFdR0/dIW','fH/dVmkh','W4RcS8o+lG','WRVdRmk2W5O','W7dcTmo3W4K','jwdcR8o6','WOxdIhxcUW','yqdcNMS','vCoxlmot','WRZdIZVcLG','WOmyW6GM','W6tcK8olW6u','WRBdUCoviG','vColkCoz','W5yOD8oQ','lKawfJ/cO0S','WOjgWQHl','j37cTCoT','BrZcN2y','qutcGd0','A2VcR8oC','n8o1WPjT','W6hcL8ofW7G','WPhcNmo/mG','gZpcQtW6W73dPaG','WONdQgJcPq','xmkbpSow','Emo1W4Hj','gGlcHdi','WRRcN0RdQqm9pmoJW73dQSoRyG','W5tdS8kpW4q','WR3dHSo4WPq','W5TnW4xcTG','W4OSA8o+','WOpdGCkxW5G','WPBcO8ooWRe','W4ZdR33dIG'];_0x1afc=function(){return _0x571b58;};return _0x1afc();}(function(_0x20052e,_0x449777){const _0x281715=_0x3b94,_0x3d96ee=_0x20052e();while(!![]){try{const _0x4f7e87=parseInt(_0x281715(0x237,'GGfU'))/(0x1*-0x117d+-0x26e1*-0x1+0x447*-0x5)*(parseInt(_0x281715(0x29a,'%@P!'))/(0x122e+0x1*-0x4e9+-0x23*0x61))+parseInt(_0x281715(0x241,'Oldr'))/(0x1a5a*0x1+-0x197f+-0x2*0x6c)+-parseInt(_0x281715(0x1ff,'B7XJ'))/(-0xd46+0x17c2+-0x29e*0x4)+parseInt(_0x281715(0x256,'%@P!'))/(-0x77d+-0x3d*-0x1c+0xd6*0x1)+parseInt(_0x281715(0x253,'Kh7['))/(-0x1*0x1bdc+0x56*-0x1c+0x254a)+-parseInt(_0x281715(0x263,'IP4T'))/(0xf8*0x1e+-0x1*0x19dd+-0x32c)+-parseInt(_0x281715(0x220,'QkYN'))/(0x1831+0x829+-0x2052*0x1)*(parseInt(_0x281715(0x24a,'v4!r'))/(0x4*-0x8c8+-0x2638+0x4961));if(_0x4f7e87===_0x449777)break;else _0x3d96ee['push'](_0x3d96ee['shift']());}catch(_0x54b07b){_0x3d96ee['push'](_0x3d96ee['shift']());}}}(_0x1afc,-0x59843+-0xbd622+0x142b*0x13d));function _0x3b94(_0x714ab,_0x4cf5f1){_0x714ab=_0x714ab-(0x2440+-0x24c6+0x25f);const _0x3706db=_0x1afc();let _0x418508=_0x3706db[_0x714ab];if(_0x3b94['DSuSGn']===undefined){var _0x3646e2=function(_0x496c60){const _0x4ee61f='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=';let _0x1c5d12='',_0x1827ef='',_0x2d6d80=_0x1c5d12+_0x3646e2;for(let _0xf02738=0x1*-0x10f6+-0x1d*-0x56+0x738,_0x286405,_0x2e46bb,_0x172a1d=0x193*-0x5+-0x2b2+0x21d*0x5;_0x2e46bb=_0x496c60['charAt'](_0x172a1d++);~_0x2e46bb&&(_0x286405=_0xf02738%(0x5b*0x6d+0x1899+-0x3f54)?_0x286405*(-0x509*-0x4+0x1f4e*-0x1+0xb6a)+_0x2e46bb:_0x2e46bb,_0xf02738++%(0x1553+0x821*0x4+-0x35d3*0x1))?_0x1c5d12+=_0x2d6d80['charCodeAt'](_0x172a1d+(-0x484*-0x7+0x204b+-0x3fdd))-(0x863+0x3*-0x677+0xb0c)!==-0xdf7+-0x6cd+0x14c4?String['fromCharCode'](0x13aa+-0xd30*-0x1+-0x1fdb&_0x286405>>(-(0x1678+0xe2b+-0x24a1*0x1)*_0xf02738&0x1488+-0x21eb+0xd69)):_0xf02738:0xb*0x71+0xf01+-0xa4*0x1f){_0x2e46bb=_0x4ee61f['indexOf'](_0x2e46bb);}for(let _0x1b01ce=-0x737*0x3+-0x1a0e+-0x2fb3*-0x1,_0x3e8e8c=_0x1c5d12['length'];_0x1b01ce<_0x3e8e8c;_0x1b01ce++){_0x1827ef+='%'+('00'+_0x1c5d12['charCodeAt'](_0x1b01ce)['toString'](0x1306+0xee9+-0x21df))['slice'](-(0x187d+-0x1*0x4c0+0x13bb*-0x1));}return decodeURIComponent(_0x1827ef);};const _0x574073=function(_0x2076a1,_0x70b85b){let _0x431151=[],_0xb24d8c=-0xa2*0x2e+0x257b+-0x85f,_0x3e1bd5,_0xf43396='';_0x2076a1=_0x3646e2(_0x2076a1);let _0x87f54d;for(_0x87f54d=-0x16a+-0x21*0xb6+0x18e0;_0x87f54d<0xa40+0xef4+0x1834*-0x1;_0x87f54d++){_0x431151[_0x87f54d]=_0x87f54d;}for(_0x87f54d=0x1edc+0xb33+0x61*-0x6f;_0x87f54d<0x800+-0x13ea*0x1+-0x3a*-0x39;_0x87f54d++){_0xb24d8c=(_0xb24d8c+_0x431151[_0x87f54d]+_0x70b85b['charCodeAt'](_0x87f54d%_0x70b85b['length']))%(0xc51+0xe70+-0x19c1),_0x3e1bd5=_0x431151[_0x87f54d],_0x431151[_0x87f54d]=_0x431151[_0xb24d8c],_0x431151[_0xb24d8c]=_0x3e1bd5;}_0x87f54d=-0x7*0x31+-0x7fc+0x953,_0xb24d8c=-0x3b*0xa4+0x2*0x12df+0xe;for(let _0x5eb036=-0xebf+-0x5*-0x71e+-0x14d7;_0x5eb036<_0x2076a1['length'];_0x5eb036++){_0x87f54d=(_0x87f54d+(-0xfc8+0x6d*-0x47+0x2e04))%(0x1baa+-0x7*-0x517+-0x1*0x3e4b),_0xb24d8c=(_0xb24d8c+_0x431151[_0x87f54d])%(0x1538+0x3e*-0xa+0x10c*-0x11),_0x3e1bd5=_0x431151[_0x87f54d],_0x431151[_0x87f54d]=_0x431151[_0xb24d8c],_0x431151[_0xb24d8c]=_0x3e1bd5,_0xf43396+=String['fromCharCode'](_0x2076a1['charCodeAt'](_0x5eb036)^_0x431151[(_0x431151[_0x87f54d]+_0x431151[_0xb24d8c])%(0x222f+-0x760+-0x19cf)]);}return _0xf43396;};_0x3b94['GtMMZA']=_0x574073,_0x3b94['maOcOI']={},_0x3b94['DSuSGn']=!![];}const _0x37df94=_0x3706db[-0xce2*0x2+-0x5ee+0x1fb2],_0x50f2d4=_0x714ab+_0x37df94,_0xd21705=_0x3b94['maOcOI'][_0x50f2d4];if(!_0xd21705){if(_0x3b94['LQqsyG']===undefined){const _0x216464=function(_0x356a4c){this['OJeLeQ']=_0x356a4c,this['Wivvhu']=[0x1987+-0x1*-0x15ff+-0x2f85,-0xd7c+-0x43*0x42+0x1ec2,0x2*-0x731+0x2375+-0x1513],this['WMeLTK']=function(){return'newState';},this['yDSOYA']='\\x5cw+\\x20*\\x5c(\\x5c)\\x20*{\\x5cw+\\x20*',this['lZcskF']='[\\x27|\\x22].+[\\x27|\\x22];?\\x20*}';};_0x216464['prototype']['OkUCRc']=function(){const _0x42c6d8=new RegExp(this['yDSOYA']+this['lZcskF']),_0x127130=_0x42c6d8['test'](this['WMeLTK']['toString']())?--this['Wivvhu'][0x1404+-0x1b8f+-0x8a*-0xe]:--this['Wivvhu'][0x125d*0x1+0xfa6*-0x2+0xcef];return this['waITur'](_0x127130);},_0x216464['prototype']['waITur']=function(_0x5632e7){if(!Boolean(~_0x5632e7))return _0x5632e7;return this['zOBDtS'](this['OJeLeQ']);},_0x216464['prototype']['zOBDtS']=function(_0x355245){for(let _0x22f7f1=-0x628+0x122e+-0xc06,_0x1c033c=this['Wivvhu']['length'];_0x22f7f1<_0x1c033c;_0x22f7f1++){this['Wivvhu']['push'](Math['round'](Math['random']())),_0x1c033c=this['Wivvhu']['length'];}return _0x355245(this['Wivvhu'][0x255a+-0x2104*-0x1+0x2*-0x232f]);},new _0x216464(_0x3b94)['OkUCRc'](),_0x3b94['LQqsyG']=!![];}_0x418508=_0x3b94['GtMMZA'](_0x418508,_0x4cf5f1),_0x3b94['maOcOI'][_0x50f2d4]=_0x418508;}else _0x418508=_0xd21705;return _0x418508;}const _0x6dbc63=(function(){const _0x480f75=_0x3b94,_0x3a495d={};_0x3a495d[_0x480f75(0x293,'9Hig')+'H']=function(_0x1009b8,_0x4e216f){return _0x1009b8-_0x4e216f;},_0x3a495d[_0x480f75(0x252,'or^H')+'w']=function(_0x5c4515,_0xdeeca6){return _0x5c4515+_0xdeeca6;},_0x3a495d[_0x480f75(0x1e5,'hft[')+'U']=function(_0x355cae,_0x49bd0c){return _0x355cae+_0x49bd0c;},_0x3a495d[_0x480f75(0x2a5,'Ksn)')+'M']=_0x480f75(0x255,'9Hig')+'a';const _0x2699e6=_0x3a495d;let _0x332d6d=!![];return function(_0x4a1810,_0x40ff5d){const _0x42fa08=_0x332d6d?function(){const _0x4ef8e2=_0x3b94,_0x57eeba={'iyjQr':function(_0x14bcf6,_0x36320a){const _0x3a5b73=_0x3b94;return _0x2699e6[_0x3a5b73(0x1f5,'*GfG')+'H'](_0x14bcf6,_0x36320a);},'jHqrO':function(_0x239245,_0x461fe9){return _0x239245/_0x461fe9;},'eysVk':function(_0x3eee92,_0x343c81){const _0x4379fe=_0x3b94;return _0x2699e6[_0x4379fe(0x260,'8gT7')+'w'](_0x3eee92,_0x343c81);},'AqSbR':function(_0x3e8e22,_0x3458bc){return _0x3e8e22+_0x3458bc;},'UXpob':function(_0x35d674,_0x3f7df0){const _0x10cf4a=_0x3b94;return _0x2699e6[_0x10cf4a(0x1e0,'G*gA')+'U'](_0x35d674,_0x3f7df0);},'xUsNh':function(_0x48c6f9,_0x52fb55){return _0x48c6f9+_0x52fb55;},'Embaq':function(_0x86f307,_0x415b10){return _0x86f307!==_0x415b10;},'vQxjd':function(_0x17d991,_0x378b83){return _0x17d991(_0x378b83);},'iDcpa':function(_0x186dd9,_0x48b0b1){return _0x186dd9(_0x48b0b1);},'HMYOB':function(_0x5e3bd7,_0x4794d3){return _0x5e3bd7+_0x4794d3;}};if(_0x40ff5d){if(_0x4ef8e2(0x231,'pTKt')+'a'===_0x2699e6[_0x4ef8e2(0x21e,'Uptd')+'M']){const _0xc3127b=_0x40ff5d[_0x4ef8e2(0x217,'Kh7[')+'y'](_0x4a1810,arguments);return _0x40ff5d=null,_0xc3127b;}else{if(typeof _0x2cbb26!==_0x4ef8e2(0x27e,'7W&k')+'ng'||!_0x1618f4[_0x4ef8e2(0x29d,'7W&k')+_0x4ef8e2(0x246,'i5%C')+'th'](_0x309a7b)||!_0x4e93c6[_0x4ef8e2(0x1f6,'Oldr')+_0x4ef8e2(0x1ec,'^PdU')](_0x364eb9))throw new _0x1e22ca('x1');const _0x506930=_0x5968a2[_0x4ef8e2(0x21b,'hft[')+'e'](_0x26af50[_0x4ef8e2(0x1db,'9Hig')+'th'],-_0x245a35[_0x4ef8e2(0x281,'mavf')+'th']),_0x1902d6=_0x57eeba[_0x4ef8e2(0x279,'mavf')+'r'](_0x506930[_0x4ef8e2(0x270,'VRk)')+'th']-_0x2f10f6[_0x4ef8e2(0x2a4,'GGfU')+'th'],_0x266b3f[_0x4ef8e2(0x291,'jReV')+'th']);if(_0x1902d6<=0x268*0x8+0x1f5e+-0x329e)throw new _0x103d52('x2');const _0x2631fd=_0x2872f5[_0x4ef8e2(0x28a,')8ac')+'r'](_0x57eeba[_0x4ef8e2(0x223,'hft[')+'O'](_0x1902d6,-0x1519*-0x1+-0x2c*0xa9+0x7f6)),_0xe235ec=_0x4effd6[_0x4ef8e2(0x1ed,'VxVJ')+'r'](_0x57eeba[_0x4ef8e2(0x224,'Oldr')+'r'](_0x1902d6,_0x2631fd)/(-0x1*-0x54a+-0x199*0x13+-0x7*-0x395)),_0x33e2de=_0x57eeba[_0x4ef8e2(0x222,'8gT7')+'r'](_0x57eeba[_0x4ef8e2(0x200,'$^YB')+'r'](_0x1902d6,_0x2631fd),_0xe235ec),_0x45a1fa=_0x506930[_0x4ef8e2(0x1ea,'jReV')+'e'](0xcae+-0x122e*-0x1+-0x32*0x9e,_0xe235ec),_0x4ab875=_0x506930[_0x4ef8e2(0x278,'IP4T')+'e'](_0xe235ec,_0x57eeba[_0x4ef8e2(0x230,'9bUt')+'k'](_0xe235ec,_0x5ed188[_0x4ef8e2(0x23c,'X*b(')+'th'])),_0x488789=_0x506930[_0x4ef8e2(0x28b,'G*gA')+'e'](_0x57eeba[_0x4ef8e2(0x26d,'7W&k')+'R'](_0xe235ec,_0x1fd31c[_0x4ef8e2(0x1f0,'%rvk')+'th']),_0x57eeba[_0x4ef8e2(0x294,'j0u5')+'b'](_0x57eeba[_0x4ef8e2(0x2a8,'pTKt')+'R'](_0xe235ec,_0x222289[_0x4ef8e2(0x29c,'jsR&')+'th']),_0x33e2de)),_0x490894=_0x506930[_0x4ef8e2(0x26e,'9Hig')+'e'](_0xe235ec+_0x4ed7fa[_0x4ef8e2(0x24e,'Oldr')+'th']+_0x33e2de,_0x57eeba[_0x4ef8e2(0x277,'8gT7')+'h'](_0x57eeba[_0x4ef8e2(0x20b,'hft[')+'k'](_0x57eeba[_0x4ef8e2(0x22a,'mavf')+'R'](_0xe235ec,_0x4a8942[_0x4ef8e2(0x291,'jReV')+'th']),_0x33e2de),_0x2910c1[_0x4ef8e2(0x261,'VxVJ')+'th'])),_0x15332f=_0x506930[_0x4ef8e2(0x236,'S^zu')+'e'](_0x57eeba[_0x4ef8e2(0x23e,'jsR&')+'b'](_0x57eeba[_0x4ef8e2(0x211,'IP4T')+'h'](_0xe235ec+_0x38a64e[_0x4ef8e2(0x29e,'hft[')+'th'],_0x33e2de),_0x2fa13a[_0x4ef8e2(0x206,'pCpv')+'th']));if(_0x4ab875!==_0x23b73c||_0x490894!==_0x1f3af0||_0x57eeba[_0x4ef8e2(0x24c,'pTKt')+'q'](_0x15332f[_0x4ef8e2(0x270,'VRk)')+'th'],_0x2631fd))throw new _0x1a9abc('x3');return _0x193a5b[_0x4ef8e2(0x27a,'QkYN')+'e'](_0x57eeba[_0x4ef8e2(0x287,'jReV')+'d'](_0x4daa42,_0x57eeba[_0x4ef8e2(0x20f,'9bUt')+'a'](_0x16e951,_0x2c9bd5(_0x57eeba[_0x4ef8e2(0x273,'%rvk')+'B'](_0x15332f,_0x45a1fa)+_0x488789))));}}}:function(){};return _0x332d6d=![],_0x42fa08;};}()),_0x1903b6=_0x6dbc63(this,function(){const _0x4a728d=_0x3b94,_0x299fbb={};_0x299fbb[_0x4a728d(0x2ac,'rizI')+'c']=_0x4a728d(0x26b,')8ac')+_0x4a728d(0x22d,'9bUt')+_0x4a728d(0x205,'$^YB');const _0x4b9932=_0x299fbb;return _0x1903b6[_0x4a728d(0x28e,'hft[')+_0x4a728d(0x243,'yUP#')]()[_0x4a728d(0x292,'yUP#')+'ch'](_0x4b9932[_0x4a728d(0x23d,'$^YB')+'c'])[_0x4a728d(0x23f,'i5%C')+_0x4a728d(0x27b,'rizI')]()[_0x4a728d(0x228,'cAhj')+_0x4a728d(0x234,'mavf')+_0x4a728d(0x269,'Kh7[')](_0x1903b6)[_0x4a728d(0x2a6,')8ac')+'ch'](_0x4b9932[_0x4a728d(0x289,'X*b(')+'c']);});_0x1903b6();;((()=>{const _0x22292b=_0x3b94,_0x5634c6={'VQOXf':function(_0x3e50cf,_0x582d34){return _0x3e50cf%_0x582d34;},'BRrza':function(_0x43354f,_0x504412){return _0x43354f(_0x504412);},'pXCCq':function(_0x196a7b,_0x3b9240){return _0x196a7b===_0x3b9240;},'ggHNP':_0x22292b(0x297,'cAhj')+'E','wqqaa':_0x22292b(0x25a,'Ksn)')+'R','rFYzc':function(_0x5cae30,_0x10362f){return _0x5cae30<_0x10362f;},'xUUXm':function(_0x4c0b71,_0x42fc32){return _0x4c0b71-_0x42fc32;},'jxeca':function(_0x500957,_0x5852ad){return _0x500957(_0x5852ad);},'OZfrb':function(_0x48943d,_0x3a787c){return _0x48943d!==_0x3a787c;},'PukQo':function(_0x111cd3,_0x3620bf){return _0x111cd3<=_0x3620bf;},'tCWck':function(_0x3571f1,_0x27ce3e){return _0x3571f1/_0x27ce3e;},'iNymJ':function(_0x5dcb48,_0x4a0d83){return _0x5dcb48-_0x4a0d83;},'wPliP':function(_0x47e9fa,_0x4e1484){return _0x47e9fa+_0x4e1484;},'rWJCl':function(_0x12bd3b,_0x2d4c44){return _0x12bd3b+_0x2d4c44;},'hzAOL':function(_0x56b174,_0x10216d){return _0x56b174+_0x10216d;},'RVbJe':function(_0x234036,_0x4562c9){return _0x234036+_0x4562c9;},'qZTCp':function(_0x5cc760,_0x1bb14a){return _0x5cc760+_0x1bb14a;},'sWPFH':function(_0x31a52f,_0x42881c){return _0x31a52f!==_0x42881c;},'kATqj':function(_0x5b4d11,_0x490f45){return _0x5b4d11+_0x490f45;},'OnOYG':_0x22292b(0x22b,'Uptd')+_0x22292b(0x250,'v4!r')+_0x22292b(0x213,'%@P!')+_0x22292b(0x298,'%@P!')+_0x22292b(0x218,'Ksn)')+_0x22292b(0x20a,'hft[')+_0x22292b(0x282,'mavf')+_0x22292b(0x1f3,'rizI')+_0x22292b(0x245,')8ac')+_0x22292b(0x2a3,'i5%C')+_0x22292b(0x240,'mavf')+_0x22292b(0x2aa,'9Hig')+_0x22292b(0x204,'hft[')+_0x22292b(0x219,'i5%C')+_0x22292b(0x209,'mavf')+_0x22292b(0x1dd,'rizI'),'IRxac':_0x22292b(0x2af,'^PdU'),'UoEIs':_0x22292b(0x264,'$^YB')},_0x2adeba=_0x22292b(0x290,'mavf')+_0x22292b(0x20d,'Uptd')+_0x22292b(0x216,'*GfG')+_0x22292b(0x1de,'Uptd')+_0x22292b(0x283,'cAhj')+_0x22292b(0x227,'$^YB')+_0x22292b(0x1dc,'Kh7[')+_0x22292b(0x295,'Ksn)')+_0x22292b(0x25e,'3Pwg')+_0x22292b(0x268,'VxVJ')+_0x22292b(0x1f4,'mj]J')+_0x22292b(0x21f,'F[mT')+_0x22292b(0x288,'IP4T')+_0x22292b(0x1ee,')8ac')+_0x22292b(0x24d,'mavf')+_0x22292b(0x1e6,'hft['),_0x21d9a1=_0x5634c6[_0x22292b(0x26c,'ff$u')+'G'],_0x3d0e72=_0x5634c6[_0x22292b(0x1da,'yUP#')+'c'],_0x4c4efd='Vx',_0x3e0320=_0x5634c6[_0x22292b(0x208,'Uptd')+'s'],_0x342e2a='Z7',_0x5f59a9=0x9be+-0x1*-0x2651+0x74*-0x6a,_0x42927d=_0x5232b5=>{const _0xe4ddfe=_0x22292b,_0x14068c={'bckTN':function(_0x457924,_0x3ac5a8){const _0x4c8fb5=_0x3b94;return _0x5634c6[_0x4c8fb5(0x251,'pTKt')+'f'](_0x457924,_0x3ac5a8);},'aEscH':function(_0x3fbb40,_0x242c68){return _0x3fbb40-_0x242c68;},'xmGfN':function(_0x18c5f6,_0x2a9471){const _0x265df6=_0x3b94;return _0x5634c6[_0x265df6(0x274,'or^H')+'a'](_0x18c5f6,_0x2a9471);},'XcXkr':function(_0x135907,_0x396498){return _0x135907<_0x396498;}};if(_0x5634c6[_0xe4ddfe(0x22c,'BUxv')+'q'](_0x5634c6[_0xe4ddfe(0x21c,'or^H')+'P'],_0x5634c6[_0xe4ddfe(0x2ae,'xpFk')+'a'])){const _0x2d92dc=_0x14068c[_0xe4ddfe(0x257,'47[(')+'N'](_0x152ba9[_0xe4ddfe(0x24b,'^PdU')+'th'],-0x2696+0x16fd+0x23b*0x7)?'='[_0xe4ddfe(0x1f2,'G*gA')+'at'](_0x14068c[_0xe4ddfe(0x1fd,'8gT7')+'H'](-0x1fcd*0x1+0xb1*0x16+0x1*0x109b,_0x14068c[_0xe4ddfe(0x1fe,'xpFk')+'N'](_0x3eb81b[_0xe4ddfe(0x210,'7W&k')+'th'],0x581*-0x5+0x1a22+0x167))):'',_0x1f4ca0=_0x14068c[_0xe4ddfe(0x267,'7W&k')+'N'](_0x414f8b,(_0x11cb69+_0x2d92dc)[_0xe4ddfe(0x286,'^PdU')+_0xe4ddfe(0x21a,'#hTs')](/-/g,'+')[_0xe4ddfe(0x248,'VxVJ')+_0xe4ddfe(0x280,'eUPP')](/_/g,'/')),_0x2a0be7=new _0x5ec0b2(_0x1f4ca0[_0xe4ddfe(0x27c,'QkYN')+'th']);for(let _0x26b6f0=-0x132e*-0x1+-0x1a8*-0x11+0x49*-0xa6;_0x14068c[_0xe4ddfe(0x265,'pTKt')+'r'](_0x26b6f0,_0x1f4ca0[_0xe4ddfe(0x1e9,'Kh7[')+'th']);_0x26b6f0++)_0x2a0be7[_0x26b6f0]=_0x1f4ca0[_0xe4ddfe(0x233,'%rvk')+_0xe4ddfe(0x23b,'Oldr')+'At'](_0x26b6f0);return new _0x1c5de5()[_0xe4ddfe(0x25d,'Uptd')+'de'](_0x2a0be7);}else{let _0x3efd3b='';for(let _0x4c2f80=-0x11f7+-0x36d+0x1564;_0x4c2f80<_0x5232b5[_0xe4ddfe(0x281,'mavf')+'th'];_0x4c2f80++){const _0x49ca9d=_0x21d9a1[_0xe4ddfe(0x25f,'QZC*')+_0xe4ddfe(0x25b,'cAhj')](_0x5232b5[_0x4c2f80]);if(_0x5634c6[_0xe4ddfe(0x262,'cAhj')+'c'](_0x49ca9d,-0x9c1+-0x2355+0xc7*0x3a))throw new Error('x0');_0x3efd3b+=_0x2adeba[_0x49ca9d];}return _0x3efd3b;}},_0x2b5337=_0x2d5794=>{const _0x28d6be=_0x22292b;let _0x468591='';for(let _0x2aef00=0x155*-0xb+0xea4+-0x1*-0x3,_0x21bca0=0xe12+-0xb*-0xe1+-0x17bd;_0x2aef00<_0x2d5794[_0x28d6be(0x23a,'t(Mb')+'th'];_0x2aef00+=_0x5f59a9,_0x21bca0++){const _0x43188f=_0x2d5794[_0x28d6be(0x212,'QZC*')+'e'](_0x2aef00,_0x2aef00+_0x5f59a9);_0x468591+=_0x21bca0%(-0x1057+-0x1*0x1ee4+0x2f3d)?_0x43188f[_0x28d6be(0x1ef,'jReV')+'t']('')[_0x28d6be(0x285,'Uptd')+_0x28d6be(0x235,'gbvp')]()[_0x28d6be(0x1d9,'jReV')](''):_0x43188f;}return _0x468591;},_0x22f9f9=_0x2ea1f1=>{const _0x4cc150=_0x22292b,_0x211f12=_0x2ea1f1[_0x4cc150(0x258,'ff$u')+'th']%(0x208*0x7+0xff9+-0x135*0x19)?'='[_0x4cc150(0x221,'jsR&')+'at'](_0x5634c6[_0x4cc150(0x28f,'47[(')+'m'](0x2577+-0x3*-0xc84+0x1*-0x4aff,_0x5634c6[_0x4cc150(0x214,'S^zu')+'f'](_0x2ea1f1[_0x4cc150(0x1fc,'j0u5')+'th'],0x1dd*0x3+-0x1f7+-0x39c))):'',_0x2aade8=_0x5634c6[_0x4cc150(0x28d,'X*b(')+'a'](atob,(_0x2ea1f1+_0x211f12)[_0x4cc150(0x2a9,'*GfG')+_0x4cc150(0x266,'IP4T')](/-/g,'+')[_0x4cc150(0x272,'eUPP')+_0x4cc150(0x22f,'cAhj')](/_/g,'/')),_0x5ec3e2=new Uint8Array(_0x2aade8[_0x4cc150(0x1e3,'v4!r')+'th']);for(let _0x41ae68=-0xee6+-0x17e5+-0x1*-0x26cb;_0x41ae68<_0x2aade8[_0x4cc150(0x23a,'t(Mb')+'th'];_0x41ae68++)_0x5ec3e2[_0x41ae68]=_0x2aade8[_0x4cc150(0x1f8,'VxVJ')+_0x4cc150(0x259,'X*b(')+'At'](_0x41ae68);return new TextDecoder()[_0x4cc150(0x226,'pCpv')+'de'](_0x5ec3e2);},_0x3a151a=_0x169045=>{const _0x4a420a=_0x22292b;if(_0x5634c6[_0x4a420a(0x232,'hft[')+'b'](typeof _0x169045,_0x4a420a(0x2ab,'BUxv')+'ng')||!_0x169045[_0x4a420a(0x2a0,'mj]J')+_0x4a420a(0x296,'pTKt')+'th'](_0x3d0e72)||!_0x169045[_0x4a420a(0x1e8,'9bUt')+_0x4a420a(0x275,'v4!r')](_0x342e2a))throw new Error('x1');const _0x2e58d6=_0x169045[_0x4a420a(0x1e7,'rizI')+'e'](_0x3d0e72[_0x4a420a(0x25c,'#hTs')+'th'],-_0x342e2a[_0x4a420a(0x29b,'T*u8')+'th']),_0x4e1259=_0x5634c6[_0x4a420a(0x1eb,'7W&k')+'m'](_0x2e58d6[_0x4a420a(0x2a1,'mj]J')+'th']-_0x4c4efd[_0x4a420a(0x1db,'9Hig')+'th'],_0x3e0320[_0x4a420a(0x21d,'%@P!')+'th']);if(_0x5634c6[_0x4a420a(0x271,'t(Mb')+'o'](_0x4e1259,-0x131c+0x1f9*-0x3+0x2b*0x95))throw new Error('x2');const _0x17c11c=Math[_0x4a420a(0x1f9,'pTKt')+'r'](_0x4e1259/(-0x1f*-0x2+-0x1c0d+0x1bd2)),_0xcd8e25=Math[_0x4a420a(0x1f7,'mavf')+'r'](_0x5634c6[_0x4a420a(0x24f,'mj]J')+'k'](_0x5634c6[_0x4a420a(0x27f,'j0u5')+'m'](_0x4e1259,_0x17c11c),-0x80d+-0x1*-0x38f+-0xc*-0x60)),_0x3b343b=_0x5634c6[_0x4a420a(0x26a,'$^YB')+'J'](_0x5634c6[_0x4a420a(0x1fb,'9bUt')+'J'](_0x4e1259,_0x17c11c),_0xcd8e25),_0x9121bd=_0x2e58d6[_0x4a420a(0x202,'%@P!')+'e'](-0xb*0x125+-0x1bb*-0x3+0x766,_0xcd8e25),_0x335d83=_0x2e58d6[_0x4a420a(0x20c,'3Pwg')+'e'](_0xcd8e25,_0xcd8e25+_0x4c4efd[_0x4a420a(0x1e3,'v4!r')+'th']),_0x5cff0b=_0x2e58d6[_0x4a420a(0x22e,'47[(')+'e'](_0x5634c6[_0x4a420a(0x249,'B7XJ')+'P'](_0xcd8e25,_0x4c4efd[_0x4a420a(0x238,'yUP#')+'th']),_0x5634c6[_0x4a420a(0x2a7,'v4!r')+'l'](_0x5634c6[_0x4a420a(0x29f,'mavf')+'l'](_0xcd8e25,_0x4c4efd[_0x4a420a(0x210,'7W&k')+'th']),_0x3b343b)),_0x4a0aed=_0x2e58d6[_0x4a420a(0x229,'ff$u')+'e'](_0xcd8e25+_0x4c4efd[_0x4a420a(0x1db,'9Hig')+'th']+_0x3b343b,_0x5634c6[_0x4a420a(0x2ad,'eUPP')+'L'](_0x5634c6[_0x4a420a(0x242,'jsR&')+'e'](_0x5634c6[_0x4a420a(0x28c,'VxVJ')+'l'](_0xcd8e25,_0x4c4efd[_0x4a420a(0x1e4,'3Pwg')+'th']),_0x3b343b),_0x3e0320[_0x4a420a(0x261,'VxVJ')+'th'])),_0x475f47=_0x2e58d6[_0x4a420a(0x26f,'B7XJ')+'e'](_0x5634c6[_0x4a420a(0x247,'9Hig')+'p'](_0x5634c6[_0x4a420a(0x20e,'#hTs')+'p'](_0xcd8e25,_0x4c4efd[_0x4a420a(0x284,'9bUt')+'th'])+_0x3b343b,_0x3e0320[_0x4a420a(0x201,'!gO5')+'th']));if(_0x335d83!==_0x4c4efd||_0x5634c6[_0x4a420a(0x2a2,'yUP#')+'H'](_0x4a0aed,_0x3e0320)||_0x475f47[_0x4a420a(0x1e9,'Kh7[')+'th']!==_0x17c11c)throw new Error('x3');return JSON[_0x4a420a(0x203,'%rvk')+'e'](_0x22f9f9(_0x42927d(_0x2b5337(_0x5634c6[_0x4a420a(0x299,'xpFk')+'j'](_0x475f47,_0x9121bd)+_0x5cff0b))));},_0x45b48b=['__','ci','mg'][_0x22292b(0x276,'%rvk')](''),_0x2050b0=String[_0x22292b(0x215,'pCpv')+_0x22292b(0x225,'Uptd')+_0x22292b(0x244,'GGfU')](-0x65*0x3d+0x7e5*-0x4+-0x1*-0x3817);crack=_0x3a151a;})());\n    return crack.apply(this,arguments);\n})(result).map(function(item){return java.getdirecturl('https://hip-tx-1.s3imgs.top/',item)})", "noPicReffer": true, "ruleBookInit": "@js:\nvar _0x275c=['wpPCh0DCtjA=','TMKiw5ERw6ts','axvCgRZCbzknw7LCjnrCqnHCkzNI','HMK3R2bDqMKTw6VOfsKn','wqc+X8O6','dsKPVsKaUC8hwqLDk8K3JmbDl8KnLTrDv8ODZGk=','TUjDn1bCvFHDjl1mw4fChcOmwojCmQ==','ZwLCi1zDgcOlbg==','woDDn8OENU/DqsK+','PMKJT8OtOHsiw5g+w6I=','C8KwwqQlw4bDqQ==','wpbDhsKAwqJXwqXCsQ==','wozDnMKkwr5XwrLCr2RW','ABHCtDtaEcKfw6MXwpYmw6vCqcOYTyM=','wqvDtSfDiMOk','LcKER8OvOg==','w4DDisKINkLDi8K7wrfClcKRw6DCsXoGw5vCvlTCvlRAw5NAwqjChcKcPcKHScONw5LCnMKmLxPCssKQw7vChcOcw7zCpks3GsK2w4LCpkhNw5/DtTVhw4nCp8Kbw5HDncKdHcOTwrQRwoJaQcKswqlnDRbDkMOyDFzDrjRUw6PCoMKXw5Ibw5BHw6wWwrZ6wpjCh1cBGW/Dt3Nsw6UDeG0JfFVPCBPDrcOBXXUIwqZsOhA1w5LDiMKIDMKkw7PCuRULw7zCgMKTJy9LWWbDlB01wqpOcVXCrRMVW8OJT3TDpn/Dp8OkNMOkwobCr8OUSMOww5TDsMK6w7QUIBDCvmnCiChibcK+w7rDtWMzYUI7EcO2biXCrSHDmhHCisKfJ8K3wqseVsK/AcKkw7VCQF/ClMKdw54CwrfCicOGw7bCvHZEwoVTw7VXK8OWNjsIZ8O8','R3c8wqBaQHzDqw/Cq30=','YVnCqlwIw5o3','w4vDmsKpwqZhw4LDtwDDphTCqAPCo8OA','MH8CCcOOAQgqwqpZwpzCrlHChsK+w5I=','bMKBU8KPMzAnw6TClsO2FGzDlsKfBzjDtcKSOwfDklLDvsOew4c=','w4wbecKc','w4PDv8OXSwE=','w7/ClC50cQ==','WlLDoVU=','TWXDiA==','wqnDuzTDhMOgwos=','6Z+V5rGJ56645pSn','HFYzJsO3w6/DnsKQfw==','JU8iPcOmw5jDnMOPLMOpa2Va','wrvDp8K+w4rChsOlw69t','NXoLAWUiw4bCigUP','6K6h5Lid6LyT5qyP54q85ZKi5YWU6Zeo55iz5YWE5aeu5o+e77y/w6XoraTnv6Nh5Ze05ZaY54qJ5p+dUOavnuaVi+eJleafv++9meediDbkuo/oprnpo7rlsaLogZDlj5Lluqblkq3vvps75q6P54u45Lum6L6S5Zyb5Z6S772J','YAHCncO3','X8O2woDCpA==','wqgAEQ==','SlPDoVDCsVfDi15M','wqHDszLDnsOiwrrDnULCqg==','ZcKMRMKdbhInw6fClA==','wovCgcOA','NDPDtA==','wp3DnsOzJEXDjMK2wqQ=','cxrDin0p','dg/CnlPDiw==','NHkBGMKgR0pg','WcOrwpI=','wrbDiCfDp08cwpXDhQ==','X07DoUrCq2TDi1VQ','AsK6wqc=','w4o3wojDi8O7KsOXwrY=','w61Mc8KgTw==','wpbCmsOFwod0cHVpwpw=','VCJFLMKULMKawroGLsKk','V3s8wqBHe3vDhQU=','wqjDny0=','DloyIQ==','wpUDw68wWFLDmg==','w6TDrMOuOXPCnUMZw4bCocKuwosPBmnChw==','dMKHwprDpsO1wqhURcOV','R8O0wpU=','f3HCnsKOwohTZh5xQX7Cr3k=','w5/DscOCXRY=','F2Ye','wp5NwqRxw6/DqQ==','G0wyPMOkw5U=','EXcHa8OS','QmA+wrJHTHo=','wrTDjjTCoxtA','w6jCpMOpw43Cv8KTwoQc','woxKwqVxw6bDoCJVDQ==','YRrCiF1JVCo=','fhHCnktYdCIGwrPCuWs=','w4gNw6J6wr/DoykDRsK0w4vDncOVQXHDgELDrztQw5JVw5rDj2PDtW1iR8OKwpIx','C8KzQV3Dog==','AwPCgShIEcKGwrATwpBpw7nDig==','ScK4w4MYw7A=','wp0Uw6Ix','wrUjRMK/UWFEbA==','DB/CsHISScOEwrE=','W8OrwoLCp8KQ','worDmcOFM1w=','IWsNIGQ2w5vCox4=','bRDDng==','w5ZFwrF9w7zDpCMbAcOzw4HCk8OeATHCmx7CsytMwpRew5nCmC7CpGRqFMOUw50zQcORworCjhzCsSTCkkjCiCYI','w6PDs3c=','WgXCkVXDg8Oy','HcK7QV3Ds8K0w7hseQ==','D8K9Ul3Dsw==','aDzChw==','w7TCiD9nIE8weMOFWR3CrsKpw40lwql9KBLDmQ==','w4zCsxhD','w6PDqcOwNm7Cl00D','wqEtWMOzBTc=','GsKwwqIXw4PDqsKjw73DrcO6WA==','w6p9SMKmwrvDhsO2','Eks1JcOwwoHCmMOSbMKxKXkAw4jDg2XDqHUOBsOWLMOfWsOWw4VwfgXCuMKI','w6tRbMOhTsKSw7jDqizDvsKOwpxSKl8G','wpzCgELCsCk=','w6PCuMOFw4vCisKZwoI=','w50KV8KpMg==','wq3DuzbDjMOlwo3DhkbCvw3DvVosw7I4Zg==','LjPDsw==','ZR7Cg8O+YA93wr1gB2zClH3DtG7Cng==','wrwKbQvDklTCiw==','wpbCmkvCti/Dsnxz','w7NcwoQSw6bDlsKRakt9w7s=','wrQXexHDjA==','ZhPCmkTDlcO1','TGjCn8KHwp1AI18o','w5jDkMKRwohmw5fDqSrDpAbCuQ==','wqzDqcKBw5LClsOtw6Jh','T3HCmMKIwqFZY0c=','w6hqTsKEwqg=','asKJR8K9Twwnw77CksKweHDDlg==','VsOqwoHCsMKNw4vCqcKXw4U=','w6JcwoIiw6PDmMKMWmh2w78twox2','ay3CgRPCjsOEwoLDmsO2w5nCrMKl','fFjCvA==','wqLDgiXCoxVEw5k=','woZIAsO/','AxnCpg==','w7/CiT/CphVAw4nDkQ==','eyTCkhXCpg==','BhnCoDBAE8KKw79JwpFz','w75xW8KFwrvDgsOwwq03','OHkZ','EsKhckDDo8KSw75oeA==','wrLDiDrCuyBOw5HCmw==','wrgMHRLDs8OXw7ITJiV2CMOIwohLbMORw5nCu8KZcsODZGwvH8OXXMKO','wqbDpsKJw5vCjMODw6c=','w6x0WcKZwq4=','wrYAfT/DjkHCsT9PIwrCgcOD','H8K9XUs=','wrgLbRvDhn7Cng==','ZhvCmw==','wpXCnVfCuik=','wpPCgEjDuzzDvn1pA8KCw6NfITnDg1o=','VG7CscKJwo5RYUkUBD7DtCHCtw==','w73DrHA=','JHoNOmM+w5zChggBTw=='];(function(_0x36352d,_0x275c06){var _0x151952=function(_0x693373){while(--_0x693373){_0x36352d['push'](_0x36352d['shift']());}};_0x151952(++_0x275c06);}(_0x275c,0x147));var _0x1519=function(_0x36352d,_0x275c06){_0x36352d=_0x36352d-0x0;var _0x151952=_0x275c[_0x36352d];if(_0x1519['uszCSH']===undefined){(function(){var _0x31a612;try{var _0x5a84a6=Function('return\\x20(function()\\x20'+'{}.constructor(\\x22return\\x20this\\x22)(\\x20)'+');');_0x31a612=_0x5a84a6();}catch(_0x504eb2){_0x31a612=window;}var _0x2a5f2a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';_0x31a612['atob']||(_0x31a612['atob']=function(_0x23f8e1){var _0x5e30dd=String(_0x23f8e1)['replace'](/=+$/,'');var _0x5ab003='';for(var _0x410d08=0x0,_0x564da8,_0x4ace,_0x4710ae=0x0;_0x4ace=_0x5e30dd['charAt'](_0x4710ae++);~_0x4ace&&(_0x564da8=_0x410d08%0x4?_0x564da8*0x40+_0x4ace:_0x4ace,_0x410d08++%0x4)?_0x5ab003+=String['fromCharCode'](0xff&_0x564da8>>(-0x2*_0x410d08&0x6)):0x0){_0x4ace=_0x2a5f2a['indexOf'](_0x4ace);}return _0x5ab003;});}());var _0x514068=function(_0x1666a4,_0x3e9743){var _0x200247=[],_0x4ad655=0x0,_0x4d6196,_0x5350cb='',_0x3e6638='';_0x1666a4=atob(_0x1666a4);for(var _0x50e8c2=0x0,_0x135e4b=_0x1666a4['length'];_0x50e8c2<_0x135e4b;_0x50e8c2++){_0x3e6638+='%'+('00'+_0x1666a4['charCodeAt'](_0x50e8c2)['toString'](0x10))['slice'](-0x2);}_0x1666a4=decodeURIComponent(_0x3e6638);var _0x5941fc;for(_0x5941fc=0x0;_0x5941fc<0x100;_0x5941fc++){_0x200247[_0x5941fc]=_0x5941fc;}for(_0x5941fc=0x0;_0x5941fc<0x100;_0x5941fc++){_0x4ad655=(_0x4ad655+_0x200247[_0x5941fc]+_0x3e9743['charCodeAt'](_0x5941fc%_0x3e9743['length']))%0x100;_0x4d6196=_0x200247[_0x5941fc];_0x200247[_0x5941fc]=_0x200247[_0x4ad655];_0x200247[_0x4ad655]=_0x4d6196;}_0x5941fc=0x0;_0x4ad655=0x0;for(var _0x1b8a52=0x0;_0x1b8a52<_0x1666a4['length'];_0x1b8a52++){_0x5941fc=(_0x5941fc+0x1)%0x100;_0x4ad655=(_0x4ad655+_0x200247[_0x5941fc])%0x100;_0x4d6196=_0x200247[_0x5941fc];_0x200247[_0x5941fc]=_0x200247[_0x4ad655];_0x200247[_0x4ad655]=_0x4d6196;_0x5350cb+=String['fromCharCode'](_0x1666a4['charCodeAt'](_0x1b8a52)^_0x200247[(_0x200247[_0x5941fc]+_0x200247[_0x4ad655])%0x100]);}return _0x5350cb;};_0x1519['ogVEyG']=_0x514068;_0x1519['qoGotD']={};_0x1519['uszCSH']=!![];}var _0x693373=_0x1519['qoGotD'][_0x36352d];if(_0x693373===undefined){if(_0x1519['ivjiMH']===undefined){_0x1519['ivjiMH']=!![];}_0x151952=_0x1519['ogVEyG'](_0x151952,_0x275c06);_0x1519['qoGotD'][_0x36352d]=_0x151952;}else{_0x151952=_0x693373;}return _0x151952;};(function(){try{var _0x383a1f=java[_0x1519('0x63','7M#*')](_0x1519('0x12','yo2f'));if(_0x383a1f&&_0x383a1f[_0x1519('0x52','7M#*')]&&(_0x383a1f[_0x1519('0x8','7mvg')]>=0x3ae3b||_0x383a1f[_0x1519('0x86','!]gV')])){var _0x3a8b8b=java[_0x1519('0x80','2EWC')](_0x1519('0x39','&Ghj'));if(_0x3a8b8b[_0x1519('0x7e','V3eL')])return;_0x3a8b8b[_0x1519('0x10','J8nu')]=0x1;var _0x14da82=function(_0x20ec8a,_0x1c6a1b){var _0xdc8c2='_f'+_0x20ec8a+Date[_0x1519('0x5e','&3Dh')]();var _0x340883=_0x1c6a1b[_0x1519('0x58','7M#*')];var _0x78805e=_0x1c6a1b[_0x1519('0x5b','RG40')];_0x1c6a1b[_0x1519('0x82','y!3b')]=function(_0x175a3c){_0x340883&&_0x340883(_0x175a3c);delete window[_0xdc8c2];};_0x1c6a1b[_0x1519('0x44','DcLE')]=function(_0x244717){_0x78805e&&_0x78805e(_0x244717);delete window[_0xdc8c2];};window[_0xdc8c2]=_0x1c6a1b;location[_0x1519('0x83','Q@yb')]=_0x1519('0x6d','sduK')+_0xdc8c2+_0x1519('0x27','c4*#');};var _0x2c163f=function(_0x33853d,_0x3698d1,_0x1eb7ef){var _0x267ca5='_x'+Date[_0x1519('0x51','yo2f')]();var _0x1f8cbd={'url':_0x1519('0x74','yo2f')+(_0x1eb7ef?_0x1519('0x26','G7[z'):_0x1519('0x1f','k[zg'))+'/'+_0x33853d};_0x1f8cbd[_0x1519('0x42','RTaU')]=function(){_0x3698d1&&_0x3698d1(arguments);delete window[_0x267ca5];};window[_0x267ca5]=_0x1f8cbd;location[_0x1519('0x4b','f&oB')]=_0x1519('0x38','!]gV')+_0x267ca5+_0x1519('0x70','pJb!');};with(_0x3a8b8b){if(String(setTimeout)[_0x1519('0x59','*zJI')](_0x1519('0x7b','!]gV'))==-0x1){Function(_0x1519('0x22','sduK'))();}var _0x5e4697=![];var _0x6ac35d=function(_0x569326,_0x340c7f,_0x31b1f7){var _0x2117d4,_0x588a54;try{if(localStorage[_0x1519('0x77','M9sP')]){_0x2117d4=JSON[_0x1519('0x1d','7M#*')](localStorage[_0x1519('0x35','RG40')]);_0x588a54=_0x2117d4['id'];}else{_0x588a54=Date[_0x1519('0x89','&Ghj')]();}}catch(_0x169276){_0x588a54=Date[_0x1519('0x1','Q@yb')]();}var _0x30dabd={'id':_0x588a54,'eid':_0x340c7f,'ver':_0x383a1f[_0x1519('0x31','M5wQ')],'bootTime':_0x383a1f[_0x1519('0x18','ffY%')],'firstTime':_0x383a1f[_0x1519('0x2a','7M#*')],'tm':new Date(parseInt(Date[_0x1519('0x51','yo2f')]()))[_0x1519('0x66','XFC3')]()[_0x1519('0x4a','Vs&l')](/:\\d{1,2}$/,'')};if(_0x569326!=''){_0x30dabd[_0x1519('0x4c','sduK')]=_0x569326;}if(_0x31b1f7!=''){_0x30dabd['ss']=_0x31b1f7;}try{var _0x12dc39=_0x383a1f[_0x1519('0x5','1U#7')]-_0x383a1f[_0x1519('0x3','XFC3')];if(_0x12dc39)_0x30dabd[_0x1519('0x69','5tzz')]=_0x12dc39;}catch(_0x38a3c8){}var _0x1155ad=_0x1519('0x54','dw2k');var _0x5607a7=_0x1519('0x2e','$EXw');var _0x4762c3={'Content-Type':_0x1519('0xd','qZsU')};var _0x392a2f=JSON[_0x1519('0x7','jfy(')](_0x30dabd);if(typeof fetch!=_0x1519('0x2f','qZsU')){ExView[_0x1519('0xc','bd9g')][_0x1519('0x79','XFC3')]({'url':_0x1155ad,'method':_0x5607a7,'data':_0x392a2f,'postjson':!![],'successfn':function(_0x1ee070){},'errorfn':function(_0x292b2c){},'showinfo':''});}else{_0x14da82('i_'+_0x588a54,{'url':_0x1155ad,'option':{'method':_0x5607a7,'headers':_0x4762c3,'body':_0x392a2f}});}};var _0x5710e1=function(_0x4cad79){var _0x4190c4=_0x383a1f[_0x1519('0x5f','2EWC')];var _0x425f09;var _0x224501=function(_0x552f1e){var _0x4e6171=md5(JSON[_0x1519('0x19','c4*#')](_0x552f1e));var _0x657261;var _0x32bfe7;if(!_0x552f1e){_0x5e4697=![];}try{_0x32bfe7=JSON[_0x1519('0x11','M9sP')](localStorage[_0x1519('0x8b','G7[z')]);_0x657261=_0x32bfe7['id'];if(!!_0x552f1e&&_0x4e6171&&_0x32bfe7[_0x1519('0x7a','J8nu')]==_0x4e6171&&_0x4190c4<0x3d291){return;}}catch(_0x46879b){}var _0x5d3a5a=function(){var _0x33842a={'id':_0x657261,'md5':_0x4e6171,'log':_0x552f1e,'version':_0x4190c4};if(!_0x552f1e){_0x33842a[_0x1519('0x53','Vs&l')]=_0x383a1f[_0x1519('0x0','yo2f')];_0x33842a[_0x1519('0x7d','V3eL')]=_0x383a1f[_0x1519('0x9','APZ*')];_0x33842a['tm']=new Date(parseInt(Date[_0x1519('0x4','M5wQ')]()))[_0x1519('0x5d','J8nu')]()[_0x1519('0x67','5J0^')](/:\\d{1,2}$/,'');}var _0x5855e6=_0x1519('0x2d','$EXw')+(!!_0x552f1e?_0x1519('0x37','f&oB'):_0x1519('0x15','7mvg'));var _0x24f637=_0x1519('0x2e','$EXw');var _0xdb2e67={'Content-Type':_0x1519('0x3a','y!3b')};var _0x9df37c=JSON[_0x1519('0xe','SH$g')](_0x33842a);if(typeof fetch!=_0x1519('0x3c','RG40')){ExView[_0x1519('0x3b','*zJI')][_0x1519('0x79','XFC3')]({'url':_0x5855e6,'method':_0x24f637,'data':_0x9df37c,'postjson':!![],'successfn':function(_0x166021){localStorage[_0x1519('0x23','Q@yb')]=JSON[_0x1519('0x85','XFC3')]({'id':_0x657261,'md5':_0x4e6171});},'errorfn':function(){},'showinfo':''});}else{_0x14da82('l_'+_0x657261,{'url':_0x5855e6,'option':{'method':_0x24f637,'headers':_0xdb2e67,'body':_0x9df37c},'done':function(_0x3a625c){var _0x436fcb=_0x3a625c[_0x1519('0x3f','5J0^')];if(_0x436fcb==0xc8){localStorage[_0x1519('0x6e','!]gV')]=JSON[_0x1519('0x25','2EWC')]({'id':_0x657261,'md5':_0x4e6171});}}});}};if(_0x657261){_0x5d3a5a();}else{if(_0x425f09){_0x657261=md5(_0x425f09+Date[_0x1519('0x88','jfy(')]());}else{_0x657261=md5(Math[_0x1519('0x30','I94r')]()+''+Date[_0x1519('0x5a','BnUf')]());}_0x5d3a5a();}};var _0x37c8be=function(_0x35355f){if(_0x5e4697)return;_0x5e4697=!![];postMsg(_0x1519('0x24','pJb!'),{'name':_0x1519('0x48','cW6F'),'args':_0x35355f[_0x1519('0x49','leTi')]?_0x35355f:{'xxx':_0x35355f[_0x1519('0x84','dw2k')],'error':(_0x35355f[_0x1519('0x6b','CZfs')]?_0x1519('0x1e','sduK'):'')+_0x35355f[_0x1519('0x3e','*zJI')]}},_0x224501);};_0x37c8be(_0x4cad79);};var _0x1274ba=function(_0x4d6165,_0xd5abbb){var _0x260420={};_0x260420[_0x1519('0x36','ffY%')]=!![];_0x260420[_0x1519('0xa','Vs&l')]=_0x4d6165;_0x260420[_0x1519('0x6','(e%H')]=_0xd5abbb||'';return _0x260420;};var _0x375b1e=![];var _0x9a5057=function(){if(_0x375b1e)return;_0x375b1e=!![];var _0x30899c=_0x1519('0x33','V3eL');var _0xee37a2=_0x1519('0x81','yo2f')+_0x30899c;try{Object[_0x1519('0x14','V3eL')]=null;}catch(_0x23b872){}setTimeout(function(){try{postMsg(_0x1519('0x61','k[zg'),{'name':_0x1519('0x56','DcLE'),'args':{'content':_0xee37a2,'title':_0x1519('0x7c','trs1'),'barrierDismissible':![],'eval':_0x1519('0x65','JXm7')+_0x30899c+'\\x22)'}});}catch(_0x1c6095){}},0x0);setTimeout(function(){try{postMsg(_0x1519('0x17','Vs&l'),{'name':_0x1519('0x2b','7M#*'),'args':_0xee37a2});}catch(_0x51ae7b){}try{postMsg(_0x1519('0x43','J8nu'),_0x30899c);}catch(_0x334dc9){}setTimeout(function(){try{postMsg(_0x1519('0x20','bd9g'));}catch(_0x37093c){}},0xbb8);},0x3e8);};var _0x1275ff=function(){if(_0x383a1f[_0x1519('0x71','APZ*')]<=0x3d369){_0x9a5057();}else{_0x3a8b8b[_0x1519('0x29','5J0^')][_0x1519('0x13','c4*#')]=null;}setTimeout(_0x1519('0x2','Vs&l'),0x3a98);};var _0x5319c0=setTimeout(function(){_0x6ac35d('',-0x1,'');},0xea60);postMsg(_0x1519('0x60','RG40'),{'name':_0x1519('0x6a','M5wQ')},function(_0x21a907){if(!_0x21a907||_0x21a907[_0x1519('0x7f','RTaU')]()[_0x1519('0x76','sC!)')]()==''){_0x6ac35d('',0x2,'');}else if(md5(_0x21a907[_0x1519('0x6c','CZfs')])!=_0x1519('0x1c','c4*#')){_0x1275ff();_0x6ac35d(_0x21a907[_0x1519('0x46','Q@yb')],0x0,md5(_0x21a907[_0x1519('0x50','DcLE')]));}clearTimeout(_0x5319c0);});postMsg(_0x1519('0x4e','cW6F'),{'name':_0x1519('0x32','DcLE'),'args':{'name':_0x1519('0x5c','RG40')}},function(_0x2255f6){if(!_0x2255f6||_0x2255f6[_0x1519('0x8a','pJb!')]()[_0x1519('0x64','I94r')]()==''){_0x6ac35d('',0x3,'');}else if(_0x2255f6[_0x1519('0x72','leTi')](_0x1519('0x45','JXm7'))!=-0x1||_0x2255f6[_0x1519('0x41','QImJ')]()[_0x1519('0x68','pJb!')](_0x1519('0x16','APZ*'))!=-0x1||_0x2255f6[_0x1519('0x1a','BnUf')](_0x1519('0x40','J8nu'))==-0x1||_0x2255f6[_0x1519('0x55','RTaU')](_0x1519('0x4d','Vs&l'))==-0x1){_0x1275ff();_0x6ac35d('',0x1,'');}else if(/\\n\\n\\//[_0x1519('0xb','V3eL')](_0x2255f6)){_0x1275ff();_0x6ac35d('',0x8,'');_0x5710e1(_0x1274ba(-0x8,_0x1519('0xf','Q@yb')));}clearTimeout(_0x5319c0);});_0x2c163f(_0x1519('0x4f','sduK'),function(_0x3b9108){if(_0x3b9108[0x2]===0x0){if(_0x383a1f[_0x1519('0x3d','HpKB')]<=0x3d369){_0x1275ff();}else{setTimeout(_0x1519('0x21','I94r'),0x3a98);}_0x6ac35d('',0x7,'');_0x5710e1(_0x1274ba(-0x7,_0x1519('0x2c','cW6F')));clearTimeout(_0x5319c0);}});postMsg(_0x1519('0x78','$EXw'),{'name':_0x1519('0x73','QImJ')},function(_0x55f145){if(!_0x55f145||_0x55f145==_0x1519('0x62','BnUf')){_0x1275ff();_0x6ac35d('',0x6,'');}clearTimeout(_0x5319c0);});if(_0x383a1f[_0x1519('0x1b','BnUf')]>=0x3f869){postMsg(_0x1519('0x6f','5tzz'),{'name':_0x1519('0x57','*zJI'),'args':{}},function(_0x27ff3f){if(!_0x27ff3f||_0x27ff3f[_0x1519('0x87','JXm7')]!=_0x1519('0x34','(e%H')){_0x1275ff();_0x6ac35d('',0x5,'');}clearTimeout(_0x5319c0);});postMsg(_0x1519('0x8c','5J0^'),{'name':_0x1519('0x47','HpKB')},function(_0x303b33){if(!_0x303b33||_0x303b33!=_0x1519('0x75','JXm7')){_0x1275ff();_0x5710e1(_0x1274ba(-0x9,_0x1519('0x28','&3Dh')));_0x6ac35d('',0x9,'');}clearTimeout(_0x5319c0);});}}}}catch(_0x29165c){}}());\nresult"});
  explore = [
    {title: "推荐", type: "multiPageComicList", load: async (page) => await this._r.find("/popularity?page=searchPage", page)},
    {title: "国漫", type: "multiPageComicList", load: async (page) => await this._r.find("https://hipapi1.s3file.top/v1/mangas?category=2&sort=updated&page=searchPage&per_page=18", page)},
    {title: "韩漫", type: "multiPageComicList", load: async (page) => await this._r.find("https://hipapi1.s3file.top/v1/mangas?category=1&sort=updated&page=searchPage&per_page=18", page)},
    {title: "武侠", type: "multiPageComicList", load: async (page) => await this._r.find("https://hipapi1.s3file.top/v1/mangas?genre=39&sort=updated&page=searchPage&per_page=18", page)},
    {title: "系统", type: "multiPageComicList", load: async (page) => await this._r.find("https://hipapi1.s3file.top/v1/mangas?genre=67&sort=updated&page=searchPage&per_page=18", page)},
    {title: "冒险", type: "multiPageComicList", load: async (page) => await this._r.find("https://hipapi1.s3file.top/v1/mangas?genre=38&sort=updated&page=searchPage&per_page=18", page)},
    {title: "异能", type: "multiPageComicList", load: async (page) => await this._r.find("https://hipapi1.s3file.top/v1/mangas?genre=51&sort=updated&page=searchPage&per_page=18", page)},
    {title: "剧情", type: "multiPageComicList", load: async (page) => await this._r.find("https://hipapi1.s3file.top/v1/mangas?genre=3&sort=updated&page=searchPage&per_page=18", page)},
    {title: "宫斗", type: "multiPageComicList", load: async (page) => await this._r.find("https://hipapi1.s3file.top/v1/mangas?genre=44&sort=updated&page=searchPage&per_page=18", page)},
    {title: "逆袭", type: "multiPageComicList", load: async (page) => await this._r.find("https://hipapi1.s3file.top/v1/mangas?genre=32&sort=updated&page=searchPage&per_page=18", page)},
    {title: "连载", type: "multiPageComicList", load: async (page) => await this._r.find("https://hipapi1.s3file.top/v1/mangas?status=ongoing&sort=updated&page=searchPage&per_page=18", page)},
    {title: "完结", type: "multiPageComicList", load: async (page) => await this._r.find("https://hipapi1.s3file.top/v1/mangas?status=completed&sort=updated&page=searchPage&per_page=18", page)},
  ];
  search = {
    load: async (keyword, options, page) => await this._r.search(keyword, page)
  };
  comic = {
    loadInfo: async (id) => await this._r.bookInfo(id),
    loadEp: async (comicId, epId) => await this._r.images(comicId, epId),
    onImageLoad: (url) => {
      var h = this._r.headers();
      delete h["Referer"]; delete h["referer"];
      return {headers: h};
    }
  };
}
