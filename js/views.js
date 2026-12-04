/* 阅读量统一读取（Supabase views 表）
 * 以前每个页面把「全站所有文章路径」用 path=in.(...) 拼进 URL，文章一多 URL 就 ~39KB，
 * 被 Supabase 边缘层丢回 400，页面拿不到数据就显示 0。
 * 现在改成：一次分页拉全表（几十行），本地查表。缓存 5 分钟，失败不抛错。
 */
(function (global) {
    'use strict';

    var SUPABASE_URL = 'https://dgwuzhngmrksrtdrmjvm.supabase.co';
    var SUPABASE_KEY = 'sb_publishable_fMMt5IGPP8ub6Ys-QfRD4Q_OEse9xv1';
    var CACHE_KEY = 'avm.views.v1';
    var CACHE_TTL = 5 * 60 * 1000;
    var PAGE_SIZE = 1000;
    var MAX_PAGES = 20;

    var pending = null;
    var lastError = null;

    function readCache() {
        try {
            var raw = global.sessionStorage.getItem(CACHE_KEY);
            if (!raw) return null;
            var box = JSON.parse(raw);
            if (!box || !box.at || Date.now() - box.at > CACHE_TTL) return null;
            return box.map || {};
        } catch (e) {
            return null;
        }
    }

    function writeCache(map) {
        try {
            global.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), map: map }));
        } catch (e) {
            /* 隐私模式下写不进去，忽略 */
        }
    }

    function fetchPage(offset) {
        var url = SUPABASE_URL + '/rest/v1/views?select=path,count&order=path.asc' +
            '&limit=' + PAGE_SIZE + '&offset=' + offset;
        return fetch(url, {
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': 'Bearer ' + SUPABASE_KEY
            }
        }).then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
        });
    }

    function loadAll() {
        var map = {};
        function step(offset, page) {
            if (page > MAX_PAGES) return Promise.resolve(map);
            return fetchPage(offset).then(function (rows) {
                if (!Array.isArray(rows)) throw new Error('返回格式异常');
                rows.forEach(function (row) {
                    if (row && row.path) map[row.path] = row.count || 0;
                });
                if (rows.length < PAGE_SIZE) return map;
                return step(offset + PAGE_SIZE, page + 1);
            });
        }
        return step(0, 1);
    }

    function getMap() {
        var cached = readCache();
        if (cached) return Promise.resolve(cached);
        if (pending) return pending;
        pending = loadAll()
            .then(function (map) {
                lastError = null;
                writeCache(map);
                return map;
            })
            .catch(function (err) {
                lastError = String((err && err.message) || err);
                console.error('获取阅读量失败:', err);
                return {};
            })
            .then(function (map) {
                pending = null;
                return map;
            });
        return pending;
    }

    global.Views = {
        getMap: getMap,
        lastError: function () { return lastError; },
        SUPABASE_URL: SUPABASE_URL,
        SUPABASE_KEY: SUPABASE_KEY
    };
})(window);
