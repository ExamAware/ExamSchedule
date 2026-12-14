/* 时间解析：把各种手写时间写法规整成 ISO（YYYY-MM-DDTHH:mm:ss）
 * 纯函数、无 DOM 依赖，可在 Node 里单独测。
 */

function pad(n) { return n < 10 ? '0' + n : '' + n; }

/* 支持的时间写法：
 * 接受：2026-06-07 08:30 / 2026/6/7 8:30 / 2026年6月7日 8点30分
 *       6月7日 8:30（按 fallback 取年份）/ 8:30（沿用 fallback 整日）/ 下午2:30
 * 输出：{ ok:true, iso:'2026-06-07T08:30:00' } 或 { ok:false, err:'...' }
 */

function halfWidth(s) {
    return String(s).replace(/[\uFF01-\uFF5E]/g, function (c) {
        return String.fromCharCode(c.charCodeAt(0) - 0xFEE0);
    }).replace(/\u3000/g, ' ');
}

function makeIso(y, mo, d, h, mi, se, ampm) {
    if (mo < 1 || mo > 12) return { ok: false, err: '月份不在 1-12 之间' };
    if (d < 1 || d > 31) return { ok: false, err: '日期不在 1-31 之间' };
    if (h > 23) return { ok: false, err: '小时不在 0-23 之间' };
    if (mi > 59) return { ok: false, err: '分钟不在 0-59 之间' };
    if (se > 59) return { ok: false, err: '秒不在 0-59 之间' };
    if (ampm === 'pm' && h < 12) h += 12;
    if (ampm === 'am' && h === 12) h = 0;
    if (h > 23) return { ok: false, err: '小时不在 0-23 之间' };
    var dt = new Date(y, mo - 1, d, h, mi, se || 0);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) {
        return { ok: false, err: '日期不存在：' + y + '-' + mo + '-' + d };
    }
    return {
        ok: true,
        iso: y + '-' + pad(mo) + '-' + pad(d) + 'T' + pad(h) + ':' + pad(mi) + ':' + pad(se || 0)
    };
}

function parseDateTime(raw, fallback) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return { ok: false, err: '时间不能为空' };

    s = halfWidth(s);
    var ampm = null;
    if (/下午|晚上|傍晚/.test(s)) ampm = 'pm';
    else if (/上午|早上|凌晨/.test(s)) ampm = 'am';
    s = s.replace(/下午|晚上|傍晚|上午|早上|凌晨/g, '');
    s = s.replace(/：/g, ':').replace(/／/g, '/').replace(/[－—–]/g, '-')
         .replace(/年/g, '-').replace(/月/g, '-').replace(/日/g, ' ')
         .replace(/[Tt]/g, ' ')
         .replace(/点/g, ':').replace(/分/g, '').replace(/时/g, ':')
         .replace(/[~～]/g, '')
         .replace(/\s+/g, ' ').trim();
    s = s.replace(/:\s*$/, '');           // "8点" -> "8:"
    s = s.replace(/-+/g, '-').replace(/^[-\/]|[-\/]$/g, '');

    var m;
    // 完整日期 + 可选时间
    m = s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/);
    if (m) {
        return makeIso(+m[1], +m[2], +m[3], m[4] ? +m[4] : 0,
            m[5] ? +m[5] : 0, m[6] ? +m[6] : 0, ampm);
    }
    // 月日 + 可选时间（补年份）
    m = s.match(/^(\d{1,2})[-\/](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/);
    if (m) {
        var y = fallback ? fallback.year : new Date().getFullYear();
        return makeIso(y, +m[1], +m[2], m[3] ? +m[3] : 0,
            m[4] ? +m[4] : 0, m[5] ? +m[5] : 0, ampm);
    }
    // 只有时间（沿用 fallback 的日期）
    m = s.match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
    if (m) {
        if (!fallback) return { ok: false, err: '缺少日期，且没有可沿用的上一行日期' };
        return makeIso(fallback.year, fallback.month, fallback.day, +m[1],
            +m[2], m[3] ? +m[3] : 0, ampm);
    }
    // 纯小时 "8"
    m = s.match(/^(\d{1,2})$/);
    if (m && fallback) {
        return makeIso(fallback.year, fallback.month, fallback.day, +m[1], 0, 0, ampm);
    }
    return { ok: false, err: '无法识别的时间：' + String(raw).trim() };
}

function isoToDateParts(iso) {
    var m = String(iso).match(/^(\d{4})-(\d{1,2})-(\d{1,2})T(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
    if (!m) return null;
    return { year: +m[1], month: +m[2], day: +m[3], hour: +m[4], minute: +m[5], second: m[6] ? +m[6] : 0 };
}

// 配置里的时间值 -> 输入框文本
function toInputText(value) {
    var s = String(value == null ? '' : value).trim();
    if (!s) return '';
    var parsed = parseDateTime(s, null);
    if (!parsed.ok) return s;            // 认不出来就原样显示，让它标红
    var p = isoToDateParts(parsed.iso);
    return p.year + '-' + pad(p.month) + '-' + pad(p.day) + ' ' + pad(p.hour) + ':' + pad(p.minute);
}

export {
    pad,
    halfWidth,
    makeIso,
    parseDateTime,
    isoToDateParts,
    toInputText
}
