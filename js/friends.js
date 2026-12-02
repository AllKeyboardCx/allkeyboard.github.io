(function () {
    'use strict';

    var list = document.getElementById('friend-links');
    if (!list) return;

    var BASE = location.pathname.indexOf('/pages/') !== -1 ? '../' : '';
    var DATA_URL = BASE + 'data/friends.json';

    function el(tag, cls) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        return node;
    }

    function mono(name) {
        var s = (name || '?').trim();
        return s ? s.charAt(0).toUpperCase() : '?';
    }

    function avatarSrc(avatar) {
        if (/^https:\/\//i.test(avatar)) return avatar;
        if (/^http:\/\//i.test(avatar)) {
            console.warn('[friends] http 头像会被浏览器拦，改用首字母：' + avatar);
            return '';
        }
        return BASE + avatar.replace(/^\/+/, '');
    }

    function monoNode(name) {
        var span = el('span', 'friend-mono');
        span.textContent = mono(name);
        return span;
    }

    function avatarNode(item) {
        var src = item.avatar ? avatarSrc(item.avatar) : '';
        if (!src) return monoNode(item.name);

        var img = el('img', 'friend-avatar');
        img.src = src;
        img.alt = item.name || '';
        img.width = 32;
        img.height = 32;
        img.loading = 'lazy';
        img.onerror = function () {
            if (img.parentNode) img.parentNode.replaceChild(monoNode(item.name), img);
        };
        return img;
    }

    function itemNode(item) {
        var li = el('li', 'friend-link-item');
        var a = el('a', 'text-light text-decoration-none d-flex align-items-center');
        a.href = item.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.appendChild(avatarNode(item));

        var text = el('span', 'friend-text');
        var name = el('span', 'friend-name');
        name.textContent = item.name;
        text.appendChild(name);

        if (item.desc) {
            var desc = el('span', 'friend-desc');
            desc.textContent = item.desc;
            text.appendChild(desc);
        }

        a.appendChild(text);
        li.appendChild(a);
        return li;
    }

    function msg(text) {
        list.innerHTML = '';
        var li = el('li', 'text-muted small py-1');
        li.textContent = text;
        list.appendChild(li);
    }

    function safeUrl(url) {
        return typeof url === 'string' && /^https?:\/\/\S+$/i.test(url);
    }

    function render(items) {
        list.innerHTML = '';
        var valid = (items || []).filter(function (item) {
            return item && typeof item.name === 'string' && item.name && safeUrl(item.url);
        });
        if (!valid.length) {
            msg('暂无友链');
            return;
        }
        valid.forEach(function (item) {
            list.appendChild(itemNode(item));
        });
    }

    fetch(DATA_URL, { cache: 'no-cache' })
        .then(function (resp) {
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            return resp.json();
        })
        .then(function (data) {
            render(Array.isArray(data) ? data : []);
        })
        .catch(function (err) {
            console.error('[friends] 友链加载失败', err);
            msg('友链加载失败');
        });
})();
