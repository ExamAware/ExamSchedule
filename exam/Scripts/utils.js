function setCookie(name, value, days) {
    const d = new Date();
    d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = "expires=" + d.toUTCString();
    document.cookie = name + "=" + value + ";" + expires + ";path=/";
}

function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

// 保持 setCookie/getCookie 兼容提醒设置

function formatTimeWithoutSeconds(time) {
    return time.slice(0, -3);
}

const errorSystem = {
    show: function(message) {
        try {
            const container = document.querySelector('.error-container');
            const content = document.getElementById('errorMessage');
            content.textContent = message;
            container.style.display = 'flex';
            setTimeout(this.hide, 5000);
        } catch(e) {
            console.error('错误提示系统异常:', e);
        }
    },
    hide: function() {
        const container = document.querySelector('.error-container');
        if (container) container.style.display = 'none';
    }
};

/* 分享链接用的配置解码：?config=<base64url(UTF-8 JSON)>
 * 与 edit/edit.js 的编码保持对称。 */
function decodeShareConfig(encoded) {
    if (!encoded) return null;
    var s = String(encoded).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var json = new TextDecoder('utf-8').decode(bytes);
    return JSON.parse(json);
}
