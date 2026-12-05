const fs = require('fs');
const path = require('path');

const CONTENT_DIR = path.join(__dirname, '../content');
const REPO_DIR = path.join(__dirname, '..');
const MAX_SERIES_DEPTH = 12;   // 安全上限（防意外成环），不是功能限制：目录套目录就是子专栏
const MAX_PDF_DEPTH = 12;   // 与专栏一致的安全上限，PDF 放多深都能收到

const IMG_EXT = /\.(png|jpe?g|gif|webp|svg|bmp)$/i;
const PDF_EXT = /\.pdf$/i;
/* 资源目录常见名字：图片 / img / images / assets / 附件 …… 命中就排在前面 */
const ASSET_NAME_HINT = /(图片|图像|img|image|images|pic|pics|picture|pictures|assets?|附件|素材|资源|photo|photos)/i;

function toPosix(p) {
    return p.split(path.sep).join('/');
}

/* 站内绝对路径：文章页在 pages/ 下，所以统一 ../ 开头 */
function siteUrl(absPath) {
    return '../' + toPosix(path.relative(REPO_DIR, absPath));
}

function readDirSafe(dir) {
    try {
        return fs.readdirSync(dir, { withFileTypes: true });
    } catch (error) {
        return [];
    }
}

function subdirs(dir) {
    return readDirSafe(dir)
        .filter(function (entry) { return entry.isDirectory() && !entry.name.startsWith('.'); })
        .map(function (entry) { return entry.name; })
        .sort();
}

/* 资源目录 = 里面装了图片或 pdf，且自身没有 md（md 目录是专栏，不是图库） */
function isAssetDir(dir) {
    const entries = readDirSafe(dir);
    if (!entries.length) return false;
    if (entries.some(function (entry) { return entry.isFile() && /\.md$/i.test(entry.name); })) return false;
    return entries.some(function (entry) {
        return entry.isFile() && (IMG_EXT.test(entry.name) || PDF_EXT.test(entry.name));
    });
}

function assetRank(dir) {
    const entries = readDirSafe(dir);
    const assets = entries.filter(function (entry) {
        return entry.isFile() && (IMG_EXT.test(entry.name) || PDF_EXT.test(entry.name));
    }).length;
    return (ASSET_NAME_HINT.test(path.basename(dir)) ? 10000 : 0) + assets;
}

function findAssetDirs(dir) {
    return subdirs(dir)
        .map(function (name) { return path.join(dir, name); })
        .filter(isAssetDir)
        .sort(function (a, b) { return assetRank(b) - assetRank(a); });
}

function walkFiles(dir, maxDepth, matcher, out, depth) {
    const level = depth || 0;
    readDirSafe(dir).forEach(function (entry) {
        if (entry.name.startsWith('.')) return;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (level < maxDepth) walkFiles(full, maxDepth, matcher, out, level + 1);
        } else if (matcher(entry.name)) {
            out.push(full);
        }
    });
    return out;
}

function isFile(p) {
    try {
        return fs.statSync(p).isFile();
    } catch (error) {
        return false;
    }
}

/* md 所在目录一路向上到 content/，最近的排前面 */
function ancestorDirs(dirPath) {
    const chain = [];
    const stop = path.resolve(CONTENT_DIR);
    let dir = path.resolve(dirPath);
    while (dir.indexOf(stop) === 0) {
        chain.push(dir);
        if (dir === stop) break;
        const parent = path.dirname(dir);
        if (parent === dir) break;
        dir = parent;
    }
    return chain;
}

/* content/ 下所有文件按文件名建索引：只有祖先目录都找不到时才用它兜底 */
let contentFileIndexCache = null;
function contentFileIndex() {
    if (contentFileIndexCache) return contentFileIndexCache;
    contentFileIndexCache = new Map();
    walkFiles(CONTENT_DIR, 8, function () { return true; }, []).forEach(function (file) {
        const base = path.basename(file);
        if (!contentFileIndexCache.has(base)) contentFileIndexCache.set(base, []);
        contentFileIndexCache.get(base).push(file);
    });
    return contentFileIndexCache;
}

/* 文件所在目录离 md 目录有几层，用来在同名文件里挑最近的 */
function dirDistance(fromDir, file) {
    return path.relative(fromDir, path.dirname(file)).split(path.sep).filter(Boolean).length;
}

/* 找图片 / 附件真实位置：md 目录 → 各级上层目录（含其中的 img、图片 等资源目录）→ content/ 内按文件名兜底 */
function resolveAsset(ctx, filename) {
    const base = path.basename(filename);
    const ancestors = (ctx.ancestors && ctx.ancestors.length) ? ctx.ancestors : [ctx.mdDir];
    const dirs = [];
    const push = function (dir) {
        if (dir && dirs.indexOf(dir) === -1) dirs.push(dir);
    };
    ancestors.forEach(function (dir) {
        push(dir);
        findAssetDirs(dir).forEach(push);
    });

    for (let i = 0; i < dirs.length; i++) {
        const candidate = path.join(dirs[i], base);
        if (isFile(candidate)) return candidate;
    }

    const hits = contentFileIndex().get(base) || [];
    if (!hits.length) return null;

    return hits.slice().sort(function (a, b) {
        return dirDistance(ancestors[0], a) - dirDistance(ancestors[0], b);
    })[0];
}

/* md 里已经写成相对路径的 ![..](图片/x.png) / [..](a.pdf) */
function resolveRelative(ctx, rel) {
    const clean = rel.replace(/^\.\//, '');
    const bases = (ctx.ancestors && ctx.ancestors.length) ? ctx.ancestors : [ctx.mdDir];
    for (let i = 0; i < bases.length; i++) {
        const candidate = path.join(bases[i], clean);
        if (isFile(candidate)) return siteUrl(candidate);
    }
    const hit = resolveAsset(ctx, path.basename(clean));
    return hit ? siteUrl(hit) : null;
}

/* 判断 md 里写的目标是否已经指向真实文件；返回 null 表示不用改，否则返回纠正后的站内路径 */
function resolveLinkTarget(ctx, clean) {
    const repoRel = clean.replace(/^(\.\.\/)+/, '');
    if (isFile(path.join(REPO_DIR, repoRel))) return null;
    if (clean.indexOf('../') !== 0 && isFile(path.join(ctx.mdDir, clean))) return null;
    const hit = resolveAsset(ctx, path.basename(clean));
    if (hit) return siteUrl(hit);

    /* 老文章还在用仓库根目录的 pictures/，那里找到了就指过去 */
    const legacy = path.join(REPO_DIR, 'pictures', path.basename(clean));
    return isFile(legacy) ? siteUrl(legacy) : null;
}

function convertObsidianImages(content, ctx) {
    /* 1) Obsidian 双链图片：![[name]] 或 ![[name|600]] */
    let out = content.replace(/!\[\[([^\]]+)\]\]/g, function (match, inner) {
        const parts = inner.split('|');
        const name = parts[0].trim();
        const width = parts[1] ? parts[1].trim() : '';
        const base = path.basename(name);
        const found = resolveAsset(ctx, name);

        if (!found) {
            /* 没找到就维持老行为：去根目录 pictures/ */
            if (width && !PDF_EXT.test(base)) {
                return '<img src="../pictures/' + name + '" width="' + width + '" alt="' + name + '" loading="lazy" decoding="async">';
            }
            return '![' + name + '](<../pictures/' + name + '>)';
        }

        const url = siteUrl(found);
        if (PDF_EXT.test(base)) return '[' + base + '](<' + url + '>)';
        if (width) {
            return '<img src="' + url + '" width="' + width + '" alt="' + base + '" loading="lazy" decoding="async">';
        }
        return '![' + base + '](<' + url + '>)';
    });

    /* 2) 已经是相对路径的图片 / 附件：只有指向的文件真不存在时才纠正（幂等，正确的路径不动） */
    out = out.replace(/(!?)\[([^\]]*)\]\(\s*(?:<([^>]*)>|([^)\s]+))\s*\)/g, function (match, bang, text, angle, plain) {
        const target = (angle !== undefined ? angle : plain).trim();
        if (!target) return match;
        if (/^(https?:|\/|#|data:|mailto:|javascript:)/i.test(target)) return match;
        const clean = target.replace(/^\.\//, '');
        const url = resolveLinkTarget(ctx, clean);
        if (!url) return match;
        const label = path.basename(clean);
        if (PDF_EXT.test(label)) return '[' + (text || label) + '](<' + url + '>)';
        return bang + '[' + (text || label) + '](<' + url + '>)';
    });

    /* 3) 直接写在 md 里的 <img src> / <a href> 照同样规则纠正（带引号、不带引号都认） */
    out = out.replace(/(<(?:img|a)\b[^>]*?\b(?:src|href)\s*=\s*)("([^"]*)"|'([^']*)'|([^\s>]+))/gi, function (match, head, raw, dq, sq, bare) {
        const target = (dq !== undefined ? dq : sq !== undefined ? sq : bare).trim();
        if (!target) return match;
        if (/^(https?:|\/|#|data:|mailto:|javascript:)/i.test(target)) return match;
        const url = resolveLinkTarget(ctx, target.replace(/^\.\//, ''));
        if (!url) return match;
        if (dq !== undefined) return head + '"' + url + '"';
        if (sq !== undefined) return head + "'" + url + "'";
        return head + url;
    });

    return out;
}

function processMarkdownFile(filePath, ctx) {
    const original = fs.readFileSync(filePath, 'utf-8');
    const converted = convertObsidianImages(original, ctx);
    if (converted !== original) {
        fs.writeFileSync(filePath, converted, 'utf-8');
        console.log('Converted assets in: ' + toPosix(path.relative(REPO_DIR, filePath)));
        return converted;
    }
    return original;
}

function parseMetadata(content) {
    const lines = content.split('\n');
    const data = {
        title: '',        // 没写 TITLE 就留空，由 collectPosts 用文件名兜底
        date: '',
        tags: [],
        summary: ''
    };

    let bodyStart = 0;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        if (line.startsWith('TITLE ')) {
            data.title = line.substring(6).trim();
            bodyStart = i + 1;
        } else if (line.startsWith('DATE ')) {
            data.date = line.substring(5).trim();
            bodyStart = i + 1;
        } else if (line.startsWith('SUMMARY ')) {
            data.summary = line.substring(8).trim();
            bodyStart = i + 1;
        } else if (line.startsWith('TAG ')) {
            const tagStr = line.substring(4).trim();
            data.tags = tagStr ? tagStr.split(',').map(function (t) { return t.trim(); }).filter(Boolean) : [];
            bodyStart = i + 1;
        } else if (line.startsWith('# ') || (line && !line.startsWith('TITLE') && !line.startsWith('DATE') && !line.startsWith('SUMMARY') && !line.startsWith('TAG'))) {
            break;
        }
    }

    return { data: data, body: lines.slice(bodyStart).join('\n').trim() };
}

/* ---------- 文件名序号 ---------- */

const CN_DIGIT = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const CN_UNIT = { 十: 10, 百: 100 };

function cnToInt(str) {
    if (!str) return null;
    if (/^\d+$/.test(str)) return parseInt(str, 10);
    let total = 0;
    let num = 0;
    for (const ch of str) {
        if (ch in CN_DIGIT) {
            num = CN_DIGIT[ch];
        } else if (ch in CN_UNIT) {
            total += (num || 1) * CN_UNIT[ch];
            num = 0;
        } else {
            return null;
        }
    }
    return total + num;
}

const ORDINAL_ZERO = /^(前言|序言|序|引言|导言|简介|概览|概述)/;
const ORDINAL_DI = /^第\s*([0-9]+|[零〇一二两三四五六七八九十百]+)\s*(?:部分|关|章|节|课|讲|回|篇|部|期|周|天|幕|话)/;

function ordinalOf(name) {
    if (ORDINAL_ZERO.test(name)) return 0;

    let m = name.match(ORDINAL_DI);
    if (m) {
        const n = cnToInt(m[1]);
        if (n !== null) return n;
    }

    m = name.match(/^(\d+)/);
    if (m) return parseInt(m[1], 10);

    m = name.match(/^([零〇一二两三四五六七八九十百]+)\s*[、.．:：\s]/);
    if (m) {
        const n = cnToInt(m[1]);
        if (n !== null) return n;
    }

    return null;
}

function ordinalSort(posts) {
    return posts.slice().sort(function (a, b) {
        const na = a.ordinal;
        const nb = b.ordinal;
        const aHas = na !== null && na !== undefined;
        const bHas = nb !== null && nb !== undefined;
        if (aHas !== bHas) return aHas ? -1 : 1;
        if (aHas && bHas && na !== nb) return na - nb;
        const d = new Date(a.date) - new Date(b.date);
        if (d) return d;
        return a.filename < b.filename ? -1 : a.filename > b.filename ? 1 : 0;
    });
}

/* ---------- 专栏（series）辅助 ---------- */

function readSeriesMeta(seriesDir) {
    const fallback = {
        title: path.basename(seriesDir),
        summary: '',
        cover: '',
        order: []
    };
    const metaPath = path.join(seriesDir, 'series.json');
    if (!fs.existsSync(metaPath)) return fallback;

    try {
        const raw = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
        return {
            title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : fallback.title,
            summary: typeof raw.summary === 'string' ? raw.summary.trim() : '',
            cover: typeof raw.cover === 'string' ? raw.cover.trim() : '',
            order: Array.isArray(raw.order)
                ? raw.order.filter(function (f) { return typeof f === 'string'; }).map(function (f) { return f.replace(/\.md$/i, ''); })
                : []
        };
    } catch (error) {
        console.warn('  ! series.json 解析失败，回退到文件夹名: ' + metaPath + ' (' + error.message + ')');
        return fallback;
    }
}

/* 读取某个目录下的 md；seriesSlug 为 null 表示分类下的单篇 */
function collectPosts(dirPath, seriesSlug) {
    const files = readDirSafe(dirPath)
        .filter(function (entry) { return entry.isFile() && entry.name.toLowerCase().endsWith('.md'); })
        .map(function (entry) { return entry.name; })
        .sort();

    const posts = [];

    for (const file of files) {
        const filePath = path.join(dirPath, file);
        const ctx = { mdDir: dirPath, ancestors: ancestorDirs(dirPath) };
        const content = processMarkdownFile(filePath, ctx);
        const meta = parseMetadata(content);

        const stat = fs.statSync(filePath);
        const defaultDate = stat.mtime.toISOString().split('T')[0];
        const baseName = file.replace(/\.md$/i, '');

        const post = {
            title: meta.data.title || baseName,
            filename: seriesSlug ? seriesSlug + '/' + baseName : baseName,
            date: meta.data.date || defaultDate,
            tags: meta.data.tags,
            summary: meta.data.summary,
            ordinal: ordinalOf(baseName)
        };

        if (seriesSlug) post.series = seriesSlug;

        posts.push(post);
    }

    return posts;
}

function sortByDateDesc(posts) {
    return posts.slice().sort(function (a, b) {
        const d = new Date(b.date) - new Date(a.date);
        if (d) return d;
        const na = a.ordinal;
        const nb = b.ordinal;
        const aHas = na !== null && na !== undefined;
        const bHas = nb !== null && nb !== undefined;
        if (aHas !== bHas) return aHas ? -1 : 1;
        if (aHas && bHas && na !== nb) return na - nb;
        return a.filename < b.filename ? -1 : a.filename > b.filename ? 1 : 0;
    });
}

function orderSeriesPosts(posts, order) {
    const asc = posts.slice().sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
    if (!order.length) return ordinalSort(posts);

    const rank = new Map(order.map(function (name, index) { return [name, index]; }));
    const tail = function (post) { return post.filename.split('/').pop(); };
    const known = asc.filter(function (p) { return rank.has(tail(p)); });
    const rest = asc.filter(function (p) { return !rank.has(tail(p)); });

    known.sort(function (a, b) { return rank.get(tail(a)) - rank.get(tail(b)); });

    return known.concat(rest);
}

function pickSummary(posts) {
    if (!posts || !posts.length) return '';
    const newest = sortByDateDesc(posts)[0];
    return newest && newest.summary ? newest.summary : '';
}

function pickUpdated(posts) {
    if (!posts || !posts.length) return '';
    const newest = sortByDateDesc(posts)[0];
    return newest ? newest.date : '';
}

function publicArticle(post) {
    return {
        filename: post.filename,
        title: post.title,
        date: post.date,
        tags: post.tags,
        summary: post.summary
    };
}

/* 递归收集专栏：目录里有 md 就是专栏，里面有 md 的子目录是子专栏 */
function listSeries(parentDir, parentSlug, depth) {
    const level = depth || 1;
    const results = [];

    for (const name of subdirs(parentDir)) {
        const dir = path.join(parentDir, name);
        if (isAssetDir(dir)) {
            console.log('  - ' + (parentSlug ? parentSlug + '/' : '') + name + ': 资源目录，跳过');
            continue;
        }

        const slug = parentSlug ? parentSlug + '/' + name : name;
        const meta = readSeriesMeta(dir);
        const posts = collectPosts(dir, slug);
        posts.forEach(function (post) { post.seriesTitle = meta.title; });

        /* 目录套目录就是子专栏，层级不设限；只在碰到安全上限时才停手 */
        let children = [];
        if (level < MAX_SERIES_DEPTH) {
            children = listSeries(dir, slug, level + 1);
        } else {
            console.warn('  ! ' + slug + ': 超过 ' + MAX_SERIES_DEPTH + ' 层，更深的部分没收录');
        }

        if (!posts.length && !children.length) {
            console.log('  - ' + slug + ': 空专栏，跳过');
            continue;
        }

        const ordered = orderSeriesPosts(posts, meta.order);
        const allPosts = ordered.concat.apply(ordered, children.map(function (child) { return child.allPosts; }));

        results.push({
            slug: slug,
            title: meta.title,
            summary: meta.summary || pickSummary(allPosts),
            cover: meta.cover,
            count: ordered.length + children.reduce(function (sum, child) { return sum + child.count; }, 0),
            updated: pickUpdated(allPosts),
            articles: ordered.map(publicArticle),
            children: children.map(function (child) { return child.public; }),
            allPosts: allPosts
        });

        console.log('  - ' + slug + ': ' + ordered.length + ' 篇' + (children.length ? ' (+' + children.reduce(function (s, c) { return s + c.count; }, 0) + ' 篇子专栏)' : ''));
    }

    return results.map(function (node) {
        node.public = {
            slug: node.slug,
            title: node.title,
            summary: node.summary,
            cover: node.cover,
            count: node.count,
            updated: node.updated,
            articles: node.articles,
            children: node.children
        };
        return node;
    });
}

/* ---------- PDF 清单 ---------- */

/* 取名规则：只在分类「之下」的目录里找手写的 series.json；
 * 分类目录自己的 series.json 是脚本生成物，绝不能当元数据读（之前所有 PDF 都因此被标成 "binary"）。
 * 都找不到就用文件所在目录名，直接躺在分类根目录时返回空串。 */
function seriesTitleFor(dir, categoryDir) {
    if (path.resolve(dir) === path.resolve(categoryDir)) return '';
    let current = dir;
    while (current && current.indexOf(categoryDir) === 0) {
        if (path.resolve(current) === path.resolve(categoryDir)) break;
        const metaPath = path.join(current, 'series.json');
        if (fs.existsSync(metaPath)) {
            const meta = readSeriesMeta(current);
            if (meta && meta.title) return meta.title;
        }
        const parent = path.dirname(current);
        if (parent === current) break;
        current = parent;
    }
    return path.basename(dir) || '';
}

function collectPdfs() {
    const files = walkFiles(CONTENT_DIR, MAX_PDF_DEPTH, function (name) { return PDF_EXT.test(name); }, []);
    const list = files.map(function (file) {
        const rel = toPosix(path.relative(REPO_DIR, file));
        const parts = rel.split('/');            // content / <分类> / ... / x.pdf
        const category = parts[1] || '';
        const categoryDir = path.join(CONTENT_DIR, category);
        const dir = path.dirname(file);
        const seriesPath = toPosix(path.relative(categoryDir, dir));
        const stat = fs.statSync(file);

        return {
            path: rel,
            url: rel.split('/').map(encodeURIComponent).join('/'),
            title: path.basename(file).replace(/\.pdf$/i, ''),
            file: path.basename(file),
            category: category,
            series: seriesPath || null,
            seriesTitle: seriesTitleFor(dir, categoryDir),
            date: stat.mtime.toISOString().split('T')[0],
            size: stat.size
        };
    });

    list.sort(function (a, b) {
        if (a.category !== b.category) return a.category < b.category ? -1 : 1;
        const sa = a.series || '';
        const sb = b.series || '';
        if (sa !== sb) return sa < sb ? -1 : 1;
        return a.file < b.file ? -1 : a.file > b.file ? 1 : 0;
    });

    return list;
}

function buildIndex() {
    const categories = subdirs(CONTENT_DIR);

    for (const category of categories) {
        const categoryDir = path.join(CONTENT_DIR, category);

        console.log('[' + category + ']');

        const flatPosts = collectPosts(categoryDir, null);
        const nodes = listSeries(categoryDir, null, 1);
        const seriesPosts = nodes.reduce(function (acc, node) { return acc.concat(node.allPosts); }, []);
        const seriesList = nodes.map(function (node) { return node.public; });

        const posts = sortByDateDesc(flatPosts.concat(seriesPosts));

        const publicPosts = posts.map(function (post) {
            const copy = Object.assign({}, post);
            delete copy.ordinal;
            return copy;
        });

        fs.writeFileSync(path.join(categoryDir, 'index.json'), JSON.stringify(publicPosts, null, 2), 'utf-8');
        fs.writeFileSync(path.join(categoryDir, 'series.json'), JSON.stringify(seriesList, null, 2), 'utf-8');

        console.log('  => ' + posts.length + ' posts (' + flatPosts.length + ' 单篇 + ' + seriesPosts.length + ' 专栏), ' + seriesList.length + ' 个顶层专栏');
    }

    const pdfs = collectPdfs();
    fs.writeFileSync(path.join(CONTENT_DIR, 'pdf-index.json'), JSON.stringify(pdfs, null, 2), 'utf-8');
    console.log('[pdf] ' + pdfs.length + ' 份资料');
}

buildIndex();
