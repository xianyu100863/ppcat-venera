// ppcat(皮皮喵) 转 VeneraX 漫画源 | tier=C | source=漫蛙AI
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

class PP384 extends ComicSource {
  name = "漫蛙AI"
  key = "pp384_manwa_me"
  version = "1.0.0"
  minAppVersion = "1.6.0"
  url = ""
  _r = new _PP.Rule({"bookSourceName": "漫蛙AI", "bookSourceUrl": "https://manwa.me", "ruleSearchUrl": "/api/search/index?k=searchKey&page=searchPage-1@NoFetch", "ruleFindUrl": "最新更新::/api/newest/index?page=searchPage&pay=0&size=30&sort=addtime&state=0@NoFetch\n人气榜::/api/rank/index?type=0@NoFetch\n新番榜::/api/rank/index?type=1@NoFetch\n完结榜::/api/rank/index?type=2@NoFetch\n女主逆袭::/api/classes/index?tag=%E5%A4%A7%E5%A5%B3%E4%B8%BB&area=-1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\n悬疑系列::/api/classes/index?tag=%E6%82%AC%E7%96%91&area=-1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\n连载::/api/classes/index?tag=&area=-1&end=2&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\n完结::/api/classes/index?tag=&area=-1&end=1&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\n全部::/api/classes/index?tag=&area=-1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\n最旧::/api/classes/index?tag=&area=-1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=asc@NoFetch\n收藏::/api/classes/index?tag=&area=-1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=favorite&ob=desc@NoFetch\n新漫::/api/classes/index?tag=&area=-1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=id&ob=desc@NoFetch\n一般向::/api/classes/index?tag=&area=-1&end=0&gender=2&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\nBL向::/api/classes/index?tag=&area=-1&end=0&gender=0&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\n禁漫::/api/classes/index?tag=&area=-1&end=0&gender=1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\n韩国::/api/classes/index?tag=&area=2&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\n日漫::/api/classes/index?tag=&area=3&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\n国漫::/api/classes/index?tag=&area=4&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\n台漫::/api/classes/index?tag=&area=5&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\n其他::/api/classes/index?tag=&area=6&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch\n未分类::/api/classes/index?tag=&area=1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", "httpUserAgent": "-", "bookSourceLib": "var webHostList=[\n  \"mseeowpma.cc\",\n  \"mseeowpm2.cc\",\n  \"mseeowpm.pro\",\n  \"mseeowpm.cc\",\n  \"mseeowpm1.xyz\",\n  \"mmwwaapp.cc\",\n  \"mseeowpms.cc\"\n];\nvar imageHostList=[\n  'mmwwccffiimmgg1.cc',\n  'mmwwccffiimmgg2.cc',\n  'mmwwccffiimmgg3.cc',\n  'mmwwccffiimmgg4.cc',\n  'mmwwccffiimmgg5.cc',\n\n  'mmwwccffiimmgg7.cc',\n\n  'mmwwccffiimmgg9.cc',\n\n  'mmwwccffiimmgg11.cc',\n  'mmwwccffiimmgg12.cc',\n  'mmwwccffiimmgg20.cc',\n\n  'mwfimsvfast19.cc',\n  'mwfimsvfast22.cc',\n\n  //'172.96.160.224:8088',\n  'mwappimgs.cc'\n];\nvar defaultImageHost='mmwwccffiimmgg2.cc'\nfunction getHostByRace(hostList) {\n  return new Promise(function (resolve, reject) {\n    try {\n      var acList = [];\n      var errorNum = 0;\n      var callback = function (host) {\n        while (acList.length) {\n          var ac = acList.shift();\n          try {\n            ac.abort();\n          } catch (e) {}\n        }\n        resolve(host);\n      };\n      hostList.map(function (host) {\n        var ac;\n        try {\n          ac = new AbortController();\n        } catch (e) {\n          ac = {\n            signal: undefined,\n            abort: function () {},\n          };\n        }\n        acList.push(ac);\n        var url = \"https://\" + host;\n        fetch(url, {\n          method: \"get\",//\"head\",\n          //mode: \"no-cors\",\n          signal: ac.signal,\n        })\n        .then(function (res) {\n          if(res.status!=200){\n            reject();\n          }else{\n            callback(host);\n          }\n        })\n        .catch(function (e) {\n          // if (e.toString().indexOf(\"403\") != -1) {\n          //   callback(host);\n          // } else {\n            errorNum++;\n            if (errorNum == hostList.length) {\n              reject();\n            }\n          // }\n        });\n      });\n    } catch (e) {\n      reject();\n    }\n  });\n}\nfunction setImageHost(item,host){\n  console.log(\"imgHost:\"+host);\n  imageHostList.forEach(function(chost){\n    item=item.replace(RegExp(chost,'g'),host)\n  });\n  return item\n}\nfunction imgurl(url,isTrim,host) {\n    var handle = function (item) {\n        var imghost=host||defaultImageHost;\n        var url=\"https://\"+imghost;\n        item=java.getdirecturl(url,item);\n        if(host){\n          item=setImageHost(item,imghost)\n        }\n        if(isTrim) item=item.trim().replace(/\\?v=\\d+$/,'');\n        if((new URL(item)).pathname==\"/\") return '';\n        return item\n    }\n    if (typeof (url) == 'object' && !isNaN(url.length)) {\n        url = url.map(function (item) {\n            return handle(item)\n        })\n    } else if (typeof (url) == 'string') {\n        url = handle(url)\n    }\n    return url\n}\nfunction requestData(path){\n  var a=Object.assign([],webHostList),\n  CryptoJS = java.fns.CryptoJS,\n  getdirecturl = java.getdirecturl,\n  md5 = function(){\n    return CryptoJS.MD5.apply(this,arguments).toString();\n  },\n  decryptData = function(data){\n    var key = md5(l + \",noiusdfy73osadjap012njdsfn\");\n    var vector = CryptoJS.enc.Utf8.parse(key);\n    return CryptoJS.AES.decrypt(data, vector, {mode: CryptoJS.mode.ECB}).toString(CryptoJS.enc.Utf8);\n  },\n  ua='Mozilla/5.0 (Linux; Android 16; 24117RK2CC) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.8078.47 Mobile Safari/537.36 mwa-1.1.30+1 (Android/16 Xiaomi/24117RK2CC)',\n  // ua=(function(ua){\n  //   return ua.replace(/(\\sBuild\\/.*?)?; wv/,'')\n  //   .replace('; wv','')\n  //   .replace(/Android\\s([\\d\\.]+);\\s(.*?)\\)/,function(a,b,c){return 'Android '+b+'; '+c.replace(/\\s*/g,'')+')';})\n  //   .replace(' Version/4.0','')+\n  //   ' mwa-1.1.30+1 '+\n  //   '('+((ua.match(/\\((Linux; )?(.*?)(\\sBuild\\/.*?)?[; wv]*\\)/)||[])[2]||\"\")\n  //   .replace('; ',' ')\n  //   .replace(/Android\\s([\\d\\.]+)\\s/,'Android/$1 Xiaomi/').replace(/Xiaomi\\/(.*?)$/,function(a,b){return 'Xiaomi/'+b.replace(/\\s*/g,'')})+')';\n  // })(navigator.userAgent),\n  c = new Date(),\n  d = new Date(c.toUTCString()),\n  l = Math.floor(d.getTime() / 1e3),\n  e = md5(ua),\n  f = function(host,cookie){\n    return {\n      \"user-agent\":ua,\n      // \"accept\": \"application/json, text/plain, */*\",\n      \"devid\": l/*  + \",\" + e */,\n      \"accept-language\": \"zh-TW,zh;q=0.9,en-US;q=0.8,en;q=0.7\",\n      \"cookie\":cookie,\n      \"origin\":\"http://\"+host,\n      // \"accept-encoding\": \"gzip\",\n      \"host\":host,\n      \"content-type\": \"application/json; charset=utf-8\",\n      \"x-token\": md5(l + \",jsdaghuiaonfyudsfnkgjdfkdd\"),\n      \"referer\": \"http://\"+host\n    };\n  };\n\n  return new window.Promise(function(resolve,reject){\n    function handle(retry){\n      var errorHandle=function(e){\n        if(a.length>0){\n          handle();\n        }else{\n          reject(e);\n        }\n      }\n      var host=a.pop();\n      var ocookie=\"uid=405425;PHPSESSID=4296ca1582650e33cb14e62bf846d369\";\n      var cookie=\"\";\n      if(path.indexOf(\"/search/\")!=-1||path.indexOf(\"/detail/\")!=-1||retry){\n        cookie=ocookie;\n      }\n      var url=getdirecturl(\"http://\"+host,path);\n      java.curl({\n        url: url,//+\"&_=\"+Date.now(),\n        header: f(host,cookie),\n        nativeres: true\n      }).then(function(res) {\n        try{\n          res = res.result;\n          var data=JSON.parse(res.trim());\n          console.log(data);\n          var rs=decryptData(data);\n          console.log(rs);\n          var data=JSON.parse(rs).data;\n          if(path.indexOf(\"/chapters/\")!=-1&&!retry){\n            if(!data.id){\n              a=Object.assign([],webHostList);\n              return handle(true);\n            }\n          }\n          try{\n            var phost=rs.match(/\"[u]?pic[x]?\":\"https:\\\\\\/\\\\\\/(.*?)\\\\\\/static\\\\\\//)[1];\n            if(imageHostList.indexOf(phost)==-1){\n              imageHostList.push(phost);\n            }\n          }catch(e){\n\n          }\n          try{\n            var shost=data._ALL_IMG_DOMAINS||[];\n            var chost=data._CURRENT_IMG_DOMAIN;\n            if(chost) shost.push(chost);\n            shost.forEach(function(item){\n              if(imageHostList.indexOf(item)==-1){\n                imageHostList.push(item);\n              }\n            });\n          }catch(e){}      \n          getHostByRace(imageHostList).then(function(host){\n            rs=setImageHost(rs,host);\n            resolve(rs)\n          }).catch(function(){\n            rs=setImageHost(rs,defaultImageHost);\n            resolve(rs)\n          })\n        }catch(e){\n            errorHandle(e);\n        }\n      }).catch(errorHandle)\n    }\n    handle();\n  })\n}", "ruleSearchInit": "@js:\nvar url=baseUrl.replace(\"https://manwa.me\",\"\");\nrequestData(url)", "ruleSearchList": "$.data.list.*|$.data.*", "ruleSearchName": "name", "ruleSearchCoverUrl": "pic@js:imgurl(result,true)", "ruleSearchNoteUrl": "/book/{$.id}@NoFetch", "ruleSearchAuthor": "author", "ruleSearchKind": "serialize", "ruleSearchIntroduce": "text", "ruleBookInit": "@js:\nvar id=baseUrl.match(/\\/book\\/(\\d+)/)[1];\nrequestData(\"/api/detail/index?id=\"+id)", "ruleBookName": "$.data.name", "ruleCoverUrl": "$.data.picx@js:imgurl(result,true)", "ruleBookAuthor": "$.data.author", "ruleBookKind": "$.data.tags..name&&$.data.book_area&&$.data.category_name", "ruleBookUpdateTime": "$.data.last_time", "ruleIntroduce": "$.data.text", "ruleCommentUrl": "@js:baseUrl@NoFetch", "ruleChapterList": "$.data.chapter_list", "ruleChapterName": "name", "ruleContentUrl": "/chapter/{$.id}@NoFetch", "ruleCommentInit": "@js:\nvar id=baseUrl.match(/\\/book\\/(\\d+)/)[1];\nvar page=(baseUrl.match(/\\/page\\/(\\d+)/)||[])[1]||1;\nrequestData(\"/api/comment/index?id=\"+id+\"&page=\"+page+\"&chapter_id=&mode=&book_comment_id=0&sort=1\")", "ruleCommentList": "$.data.comment_list", "ruleCommentAuthor": "nickname", "ruleCommentCoverUrl": "upic@js:imgurl(result,true)", "ruleCommentTime": "addtime", "ruleCommentContent": "text", "ruleCommentUrlNext": "@js:\nvar id=baseUrl.match(/\\/book\\/(\\d+)/)[1];\nvar page=(baseUrl.match(/\\/page\\/(\\d+)/)||[])[1]||1;\npage=parseInt(page)+1;\n\"/book/\"+id+\"?comment=/page/\"+page@NoFetch", "ruleContentInit": "@js:\nvar id=(baseUrl.match(/\\/chapter\\/(\\d+)/)||[])[1];\nif(!isNaN(id)){\n  requestData(\"/api/chapters/index?id=\"+id)\n}", "ruleBookContent": "@js:\n\nvar pics = java.getString(\"$.data.piclist..pic\", true, result);\npics = imgurl(pics)\nvar photo_version = java.getString(\"$.data.photo_version\", false, result);\nif (photo_version == \"20220724\") {\n  var issupport;\n  try {\n    issupport = (java.getHostObj(\"App\") || {}).versionCode > 230226;\n  } catch (e) {}\n  pics.map(function (item) {\n    if (issupport) {\n      return (\n        item +\n        \"#__base64__:\" +\n        btoa(\n          JSON.stringify({\n            noPage: true,\n            decrypt: {\n              cipher: \"AES/CBC/PKCS7Padding\",\n              key: \"my2ecret782ecret\",\n              iv: \"my2ecret782ecret\",\n            },\n          })\n        )\n      );\n    } else {\n      return item + \"#jiami\";\n    }\n  });\n} else {\n  pics\n}\n@NoFetch", "ruleBookPageContent": "@js:\nif(baseUrl.indexOf('#jiami')==-1){\n    baseUrl\n}else{\n    fetch(baseUrl,{\n        method: 'get',\n        responseType: 'arraybuffer'\n    }).then(function(res){\n        return res.arrayBuffer()\n    }).then(function(arraybuffer){\n        var b64=java.fns.CryptByte(\"decrypt\",java.fns.arrayBufferToBase64(arraybuffer),{type:\"AES\",mode:\"CBC\",padding:\"Pkcs7\",key:'my2ecret782ecret',iv:'my2ecret782ecret'})\n        return 'data:image/webp;base64,'+b64;\n    })\n}", "noPicReffer": true});
  explore = [
    {title: "最新更新", type: "multiPageComicList", load: async (page) => await this._r.find("/api/newest/index?page=searchPage&pay=0&size=30&sort=addtime&state=0@NoFetch", page)},
    {title: "人气榜", type: "multiPageComicList", load: async (page) => await this._r.find("/api/rank/index?type=0@NoFetch", page)},
    {title: "新番榜", type: "multiPageComicList", load: async (page) => await this._r.find("/api/rank/index?type=1@NoFetch", page)},
    {title: "完结榜", type: "multiPageComicList", load: async (page) => await this._r.find("/api/rank/index?type=2@NoFetch", page)},
    {title: "女主逆袭", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=%E5%A4%A7%E5%A5%B3%E4%B8%BB&area=-1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "悬疑系列", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=%E6%82%AC%E7%96%91&area=-1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "连载", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=-1&end=2&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "完结", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=-1&end=1&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "全部", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=-1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "最旧", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=-1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=asc@NoFetch", page)},
    {title: "收藏", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=-1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=favorite&ob=desc@NoFetch", page)},
    {title: "新漫", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=-1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=id&ob=desc@NoFetch", page)},
    {title: "一般向", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=-1&end=0&gender=2&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "BL向", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=-1&end=0&gender=0&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "禁漫", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=-1&end=0&gender=1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "韩国", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=2&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "日漫", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=3&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "国漫", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=4&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "台漫", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=5&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "其他", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=6&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
    {title: "未分类", type: "multiPageComicList", load: async (page) => await this._r.find("/api/classes/index?tag=&area=1&end=0&gender=-1&has_full=0&page=searchPage&level=-1&st=last_time&ob=desc@NoFetch", page)},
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
