/* ============================================================================
 * JR 駅舎ホール案内 / JR West Concourse Board（大屏站厅版）—— JCM Scripted PIDS Preset
 * 与站台版 jr_departure_board.js 的区别：
 *   1. 表头左上把框选的所有站台排成「1・2」形式；
 *   2. 无到站接近音、无到站闪烁提示（滚动字幕随之关闭）；
 *   3. 通过本站、不停靠的列车整行不显示；
 *   其余版式、配色、数据项与站台版一致。
 * 目标环境：Minecraft 1.20.4 + MTR 4.0.0 + Joban Client Mod 2.0.0+
 * ========================================================================== */

/* ---------------------------- 可调参数 --------------------------------- */

// 预设模式：concourse = 站厅大屏版（脚本内分支用，一般不用改）
var CFG_MODE = "concourse";

// 表头「○○・○○ 方面」最多列几个目的地
var CFG_HEADER_DEST_MAX = 3;

// 是否显示 PIDS 方块配置里的「自定义信息 / Custom Message」。
// 默认关掉：不少存档里这个字段被贴进了别的东西（整段脚本、乱码），会整行顶掉到车信息。
// 想用它显示「回送」「临时通知」之类，改成 true —— 前提是先把方块配置里的内容清干净。
var CFG_SHOW_CUSTOM_MSG = false;

// ---- 到站前提示（参考板里那条闪动的「電車がまいります」）----
// 到站前多少秒开始闪；填 0 就是关闭这个效果。站厅版固定关闭。
var CFG_APPROACH_SEC = 0;
// 提示语：用「|」分两段，闪烁时逐段轮流（第一段配琥珀底黑字，第二段配琥珀字无底）
// 想换成中文就写成 "電車がまいります|列车即将进站"
var CFG_APPROACH_TEXT = "電車がまいります|Train approaching";
// 闪烁间隔（毫秒），500 = 每秒闪 2 次
var CFG_BLINK_MS = 500;

// ---- 通過（不停本站的列车）----
// 定义：车经过本站台但不在本站停靠。判定靠「这趟车 route 的停靠站表里有没有本站」：
//   整张表里没有本站 → 它只是经过 → 判为通过（只在種別栏显示「通過」/「Pass」）。
// 读不到停靠站表时，才退一步用「到站时刻 == 发车时刻」兜底。
var CFG_PASS_DETECT = true;
// 通过车处理：true = 通过本站的列车整行隐藏（站厅版）；false = 显示「通過」
var CFG_PASS_HIDE = true;
// 到站前多少秒开始闪「列車が通過します」；10 = 10 秒（CFG_PASS_HIDE=true 时不使用）
var CFG_PASS_SEC = 10;
// 通过提示语：日文|英文（「通過」本体的英文是 Pass，提示语英文是 Train Approaching）
var CFG_PASS_TEXT = "列車が通過します|Train Approaching";
// 「通過」两个字本身的颜色
var C_PASS = 0xF8A800;

// ---- 到站接近音（资源包里的 C 段：Ogg Vorbis 单声道 44.1kHz，48.405 秒）----
// 到站前 CFG_SOUND_SEC 秒开始播一次。
// JCM 2.2+ 有 TickableSoundInstance → 到站开门那一刻硬停；
// JCM 2.1.x 没有这个类，只能一次性播放，所以把起点设成整段长度，让它自然收在开门那一刻。
// 只对「停本站」的头班车播；通过车、终电状态不播。
// 站厅版：不播接近音（视觉闪烁提示也已由 CFG_APPROACH_SEC=0 关闭）
var CFG_SOUND_ENABLE = false;
var CFG_SOUND_ID = "jr_departure_board:approach_c";
var CFG_SOUND_SEC = 48.405;
var CFG_SOUND_VOLUME = 1.0;
var CFG_SOUND_PITCH = 1.0;

// ---- 到站前「行の停車駅は…」滚动字幕 ----
// 开始闪烁之后过多久（毫秒）把最后一行换成滚动字幕
var CFG_SCROLL_DELAY_MS = 5000;
// 滚动速度：每秒滚过多少「文字宽单位」（40 ≈ 每秒 4~5 个汉字）
var CFG_SCROLL_SPEED = 40;
// 字幕里的固定说法
var CFG_SCROLL_PREFIX = "行の停車駅は";
// 最多列几个停靠站（防止超长线路滚太久）
var CFG_SCROLL_MAX_STOPS = 40;

// ---- 终电提示 ----
// 一小时内没有任何列车时，第一行显示这句话；其余行留空
var CFG_CLOSED_TEXT = "☆☆☆　本日は終了しました　☆☆☆";
// 「一小时内」的判定窗口（毫秒），3600000 = 60 分钟
var CFG_CLOSED_WIN_MS = 3600000;

/* ---------------------------- 配色（取自参考板） ------------------------ */

var C_PAGE  = 0x282828;  // 面板底色
var C_BAND  = 0x2B0001;  // 行底色（暗红）
var C_GAP   = 0x000000;  // 行间黑色分隔
var C_WHITE = 0xFFFFFF;
var C_LABEL = 0xDCDCDC;  // 列名
var C_AMBER = 0xF8A800;  // 时刻 / 目的地 / 箭头
var C_GREEN = 0x50F800;  // 乗車位置 / 方面
var C_RED   = 0xF50000;  // 新快速 / 特急
var C_BLACK = 0x000000;  // 到站提示的反转字
var C_LOCAL = 0x50F800;  // 「普通」用的绿（和 ○1~N 乘车位置同一个绿）
var C_RAPID = 0xE0A000;  // 「快速 / 区间快速 / 直通快速」深黄

/* ---------------------------- 贴图 ------------------------------------- */

// 色块统一用 MTR 自带的白贴图：它在 mod 包里必然存在，
// 不依赖资源包能不能被 JCM 找到（自定义贴图 ID 曾经加载失败过，见日志
// "Failed to load texture"）。所以本脚本一个自制贴图都不需要。
var TEX_WHITE = "mtr:textures/block/white.png";

/* ---------------------------- 版式比例 ---------------------------------
 * 所有数值都是「占屏幕宽 / 高的比例」，因此 RV PIDS、LCD PIDS、
 * PIDS 1A、投影版都能自动适配，不需要为每个型号单独调坐标。
 * ---------------------------------------------------------------------- */

var HEADER_H = 0.300;   // 表头高度
var LABEL_Y  = 0.240;   // 列名行基线（顶部）——紧贴表头，中间不留空行
var ROWS_TOP = 0.296;   // 行区顶部（三行整体上移）
var ROWS_BOT = 0.985;   // 行区底部

var X_TYPE  = 0.025, W_TYPE  = 0.180;   // 種別（普通 / 快速 / 新快速…，分三色）
var X_NAME  = 0.215, W_NAME  = 0.210;   // 列車名/乗車位置（显示 ○1~N 乘车位置）
var X_TIME  = 0.435, W_TIME  = 0.120;   // 時刻
var X_DEST  = 0.575, W_DEST  = 0.300;   // 行先（淡绿）
var X_DELAY = 0.965;                    // 遅れ（右对齐，无延误时留空）

/* ---------------------------- 小工具 ----------------------------------- */

function pad2(n) {
    return n < 10 ? "0" + n : "" + n;
}

// MTR 的多语言写法是「日本語|English」，这里按语言段切开
function langParts(s) {
    return ("" + s).split("|");
}

// 只取「|」前的那一项（日文侧），不做多语言轮换。全角竖线同样当分隔符。
function jaOnly(s) {
    var str = ("" + s).replace(/\uFF5C/g, "|");
    var i = str.indexOf("|");
    return i < 0 ? str : str.substring(0, i);
}

// 多语言循环显示：优先用 JCM 自带的 TextUtil.cycleString，
// 万一这个版本没提供（JCM 2.0.x 早期版本），退回自己按时间轮换。
function cycle(s) {
    // 全角竖线也当分隔符，免得手输「快速｜Rapid」时整串原样显示
    var str = ("" + s).replace(/\uFF5C/g, "|");
    if (str.indexOf("|") < 0) return str;
    try {
        if (typeof TextUtil !== "undefined" && TextUtil && TextUtil.cycleString) {
            return TextUtil.cycleString(str);
        }
    } catch (e) { /* 忽略，走下面的兜底逻辑 */ }
    var p = str.split("|");
    return p[Math.floor(Date.now() / 4000) % p.length];
}

function hhmm(ms) {
    var d = new Date(ms);
    return pad2(d.getHours()) + ":" + pad2(d.getMinutes());
}

// 两个时间戳是不是同一天（本地时间）——用来把「明天的车次」挡在今天之外
function isSameDay(ms, ref) {
    var d1 = new Date(ms);
    var d2 = new Date(ref);
    return d1.getFullYear() === d2.getFullYear()
        && d1.getMonth() === d2.getMonth()
        && d1.getDate() === d2.getDate();
}

// TSC 的时间类字段统一是毫秒；迟延按分钟四舍五入，不足半分钟算定刻
function delayText(dev) {
    // 没有延误就什么都不显示
    if (!dev || dev <= 0) return "";
    var min = Math.round(dev / 60000);
    if (min <= 0) return "";
    return "遅れ" + min + "分";
}

// 亮度判断：太暗的线路色当文字色会看不清，退回白色
function brightness(c) {
    var r = (c >> 16 & 255) / 255;
    var g = (c >> 8 & 255) / 255;
    var b = (c & 255) / 255;
    return 0.299 * r + 0.587 * g + 0.114 * b;
}

// 種別配色：新快速/特急 红，快速/急行 橙，普通 白；
// 线路名里没有日本式种别时，用线路自己的颜色，太暗则用白色
function typeColor(name, routeColor) {
    // 新快速 / 特急 → 红
    if (name.indexOf("新快速") >= 0 || name.indexOf("特急") >= 0 ||
        name.indexOf("特急") >= 0) return C_RED;
    // 快速 / 区间快速 / 直通快速 → 深黄（「区间快速」「直通快速」都含「快速」）
    if (name.indexOf("快速") >= 0 || name.indexOf("快車") >= 0) return C_RAPID;
    // 普通 / 各停 → 淡绿
    if (name.indexOf("普通") >= 0 || name.indexOf("各停") >= 0) return C_LOCAL;
    if (typeof routeColor === "number" && brightness(routeColor) > 0.35) return routeColor;
    return C_WHITE;
}

/* ---------------------------- 绘图原语 --------------------------------- */

// 纯色矩形：拿一张 1×1 白图按颜色染色拉伸
function rect(ctx, x, y, w, h, color) {
    Texture.create("rect")
        .texture(TEX_WHITE)
        .color(color)
        .pos(x, y)
        .size(w, h)
        .draw(ctx);
}

// 方向箭头已按需求取消：不再画左/右三角，行内直接从线路编号开始。

// align: "left" / "center" / "right"
// boxW: 栏宽。JCM 的 size() 配 stretchXY() 时「只在超出时沿超出的轴压缩」，
//       所以文字永远保持原高度，不会被压成一条线。
// mode: "fit"（默认，压缩适配栏宽）/ "marquee"（超长文本滚动显示）
function text(ctx, txt, x, y, scale, color, align, boxW, mode) {
    if (txt === "" || txt == null) return;
    var t = Text.create("pids")
        .text(txt)
        .pos(x, y)
        .scale(scale)
        .color(color);
    if (align === "right") t.rightAlign();
    else if (align === "center") t.centerAlign();
    if (boxW) {
        t.size(boxW, 9);
        if (mode === "marquee") {
            try { t.marquee(); } catch (e) { t.stretchXY(); }
        } else {
            t.stretchXY();
        }
    }
    t.draw(ctx);
}

/* ---------------------------- 生命周期 --------------------------------- */

function create(ctx, state, pids) {
    // 留空：本板不需要缓存任何资源（贴图在加载期就已载入）
}

function dispose(ctx, state, pids) {
    // 没有动态贴图需要释放；但正在播的接近音要掐掉，免得板子消失后还在响
    stopApproachSound(state);
}

/* ---------------------------- 主体 ------------------------------------- */

function render(ctx, state, pids) {
    var W = pids.width;
    var H = pids.height;
    var rows = pids.rows;
    if (!rows || rows < 1) rows = 3;

    var headerH = H * HEADER_H;
    var rowsTop = H * ROWS_TOP;
    var rowsBot = H * ROWS_BOT;
    var rowH = (rowsBot - rowsTop) / rows;
    var bandH0 = rowH * 0.80;

    // 行内字号：9 单位 = 1 倍字号（JCM 的默认文本高度）。
    // 字高占行带 65%（行带本身是行高的 80%），字变大但仍完整落在行带内。
    var rowS = (bandH0 * 0.65) / 9;
    var typeS = rowS * 0.92;
    var labelS = Math.min(0.85, rowS * 0.52);

    // 同一行里字号不同时，以行内主字号为基准对齐底边（pos.y 是文字顶边）
    function baseline(sc, y) {
        return y + 9 * (rowS - sc);
    }

    // 1. 面板底色
    rect(ctx, 0, 0, W, H, C_PAGE);

    // 2. 顶部细白线（表头下方那条白线按需求去掉）
    rect(ctx, 0, 0, W, H * 0.009, C_WHITE);

    // 3. 表头
    drawHeader(ctx, pids, W, H, headerH, rows);

    // 4. 列名行
    var labelY = H * LABEL_Y;
    text(ctx, "種別 Type",   X_TYPE * W, labelY, labelS, C_LABEL, "left",  W_TYPE * W);
    // 「列車名 / 乗車位置」日英同占一行；字号和其他列名一致，
    // 放不下就靠 stretchXY 横向压缩（只压宽、不压高）
    text(ctx, "列車名 Train Name / 乗車位置 Boarding Position",
         X_NAME * W, labelY, labelS, C_LABEL, "left", W_NAME * W);
    text(ctx, "時刻 Time",   X_TIME * W, labelY, labelS, C_LABEL, "left",  W_TIME * W);
    text(ctx, "行先 Dest",   X_DEST * W, labelY, labelS, C_LABEL, "left",  (X_DELAY - 0.09 - X_DEST) * W);
    text(ctx, "遅れ Delay",  X_DELAY * W, labelY, labelS, C_LABEL, "right");

    // 5. 行区：先黑底，再逐行暗红底
    rect(ctx, 0, rowsTop, W, rowsBot - rowsTop, C_GAP);
    for (var i = 0; i < rows; i++) {
        var bandY = rowsTop + i * rowH + rowH * 0.10;
        var bandH = rowH * 0.80;
        rect(ctx, 0, bandY, W, bandH, C_BAND);
    }

    // 6. 行内容
    var arrivals = pids.arrivals();
    var nowMs = Date.now();

    // 到站接近音：到站前 CFG_SOUND_SEC 秒开播，到站立刻停
    updateApproachSound(ctx, pids, state, arrivals, nowMs);

    // 一小时内没有任何「今天」的列车（或者根本没有到站信息）→ 第一行打终电提示，其余行留空。
    // 关键：跨过 0 点后 MTR 会开始排出明天的车次，那些不能在今天显示——
    // 只要没有落在「今天且一小时以内」的车，就算本日终了。
    var soon = 0;
    if (arrivals) {
        for (var k = 0; k < rows; k++) {
            var ak = arrivals.get(k);
            if (ak == null) continue;
            var atk = 0;
            try { atk = ak.departureTime(); } catch (ek0) { atk = 0; }
            if (!atk) { try { atk = ak.arrivalTime(); } catch (ek1) { atk = 0; } }
            if (!atk) continue;
            if (atk - nowMs > CFG_CLOSED_WIN_MS) continue;
            if (!isSameDay(atk, nowMs)) continue;
            soon++;
        }
    }
    if (soon === 0) {
        var closedY = rowsTop + rowH * 0.10;
        text(ctx, CFG_CLOSED_TEXT,
             W * 0.5, closedY + (rowH * 0.80 - 9 * rowS * 1.05) / 2,
             rowS * 1.05, C_GREEN, "center", W * 0.92);
        return;
    }

    // 到站前的时间线（横幅闪烁 / 末行滚动字幕），只算一次
    var appr = approachPlan(pids, arrivals, nowMs, W, rowS);

    for (var r = 0; r < rows; r++) {
        var bY = rowsTop + r * rowH + rowH * 0.10;
        var bH = rowH * 0.80;
        var ty = bY + (bH - 9 * rowS) / 2;

        // 自定义信息（PIDS 方块配置里填的）优先，整行显示
        // 注意：这里不做「|」多语言切分——自定义信息里可能有「||」之类的普通字符，
        // 一旦切分会把一句话拆成几段、每帧只显示其中一段（看起来像乱跳）。
        // 文本可能很长（比如误贴进去的一大段话），所以走 marquee 滚动，而不是压缩成一条线。
        var msg = CFG_SHOW_CUSTOM_MSG ? pids.getCustomMessage(r) : "";
        if (msg && msg !== "") {
            text(ctx, "" + msg, W * 0.04, bY + (bH - 9 * rowS * 1.1) / 2,
                 rowS * 1.1, C_AMBER, "left", W * 0.92, "marquee");
            continue;
        }

        if (pids.isRowHidden(r)) continue;

        // 到站前：最后一行清空，改成「行の停車駅は…」滚动字幕（滚完自动还原车次）
        if (appr != null && appr.scroll && r === rows - 1 && rows > 1) {
            drawScroll(ctx, appr, W, bY, bH, rowS);
            continue;
        }

        var a = arrivals ? arrivals.get(r) : null;
        if (a == null) continue;

        // 跨 0 点后 MTR 会把明天的车次也排进来，那些不属于今天，直接不画
        var tv = 0;
        try { tv = a.departureTime(); } catch (ea) { tv = 0; }
        if (!tv) { try { tv = a.arrivalTime(); } catch (eb) { tv = 0; } }
        if (tv && !isSameDay(tv, nowMs)) continue;

        // 通过列车：站厅版整行不显示；站台版进到站前 10 秒窗口后只画「通過」提示
        if (isPassingTrain(pids, a)) {
            if (CFG_PASS_HIDE) continue;
            var pEta = 0;
            try { pEta = a.arrivalTime(); } catch (ep) { pEta = 0; }
            if (pEta && nowMs >= pEta - CFG_PASS_SEC * 1000) {
                drawPassingRow(ctx, W, bY, bH, rowS, nowMs, pEta);
                continue;
            }
        }

        // 6.1 方向箭头（已按需求取消，这里不再绘制）

        // 6.2 種別：优先读 MTR 的「路线号码 routeNumber」（普通/快速/新快速写在这个字段里），
        //     取不到才退回路线名 routeName
        var rn = "";
        try { rn = "" + a.routeNumber(); } catch (e4) { rn = ""; }
        if (rn === "" || rn === "null") {
            try { rn = "" + a.routeName(); } catch (e4b) { rn = ""; }
            if (rn === "null") rn = "";
        }
        var rc = 0xFFFFFF;
        try { rc = a.routeColor(); } catch (e3) { rc = 0xFFFFFF; }
        // 種別和行先用同一个颜色：普通 = ○1~N 那个绿，快速 = 深黄，新快速/特急 = 红
        var typeC = typeColor(rn, rc);
        if (rn !== "") {
            text(ctx, cycle(rn), X_TYPE * W, baseline(typeS, ty), typeS,
                 typeC, "left", W_TYPE * W);
        }

        // 6.1 列車名/乗車位置：显示乘车位置「○1~N」（N = 编组辆数）
        var cars = 0;
        try { cars = a.carCount(); } catch (e5) { cars = 0; }
        if (cars > 0) {
            text(ctx, "○1~" + cars, X_NAME * W, baseline(rowS * 0.92, ty), rowS * 0.92,
                 C_GREEN, "left", W_NAME * W);
        }

        // 6.4 時刻（发车时刻，取不到就用到站时刻）
        var t = 0;
        try { t = a.departureTime(); } catch (e6) { t = 0; }
        if (!t) { try { t = a.arrivalTime(); } catch (e7) { t = 0; } }
        if (t) {
            text(ctx, hhmm(t), X_TIME * W, ty, rowS, C_AMBER, "left", W_TIME * W);
        }

        // 6.5 行先（目的地；终点站追加「当駅止」）
        var dest = "";
        try { dest = "" + a.destination(); } catch (e8) { dest = ""; }
        var terminating = false;
        try { terminating = a.terminating(); } catch (e9) { terminating = false; }
        if (dest !== "" && dest !== "null") {
            var destText = cycle(dest);
            if (terminating) {
                var dp = langParts(dest);
                destText = dp.length > 1 ? (dp[0] + "（当駅止）|" + dp[1] + " (terminates)")
                                         : (destText + "（当駅止）");
                destText = cycle(destText);
            }
            // 行先固定用 ○1~N 那个绿，不跟種别走
            text(ctx, destText, X_DEST * W, ty, rowS, C_GREEN, "left", W_DEST * W);
        }

        // 6.6 遅れ
        var dev = 0;
        try { dev = a.deviation(); } catch (e10) { dev = 0; }
        var dText = delayText(dev);
        text(ctx, dText, X_DELAY * W, baseline(rowS * 0.92, ty), rowS * 0.92,
             C_RED, "right");

        // 6.7 到站前提示：第一行闪「電車がまいります」（车到站或字幕滚完就停）
        if (appr != null && appr.banner && r === 0) {
            drawApproach(ctx, W, bY, bH, rowS);
        }
    }
}

/* ---------------- 到站接近音 ------------------------------------------ */

// 拿到脚本的 SoundManager（不同 JCM 版本暴露方式不一样，逐个试）
function soundManagerOf(ctx) {
    if (ctx == null) return null;
    try { if (typeof ctx.getSoundManager === "function") return ctx.getSoundManager(); } catch (e1) { }
    try { if (typeof ctx.soundManager === "function") return ctx.soundManager(); } catch (e2) { }
    try {
        if (ctx.soundManager != null) {
            if (typeof ctx.soundManager === "function") return ctx.soundManager();
            return ctx.soundManager;
        }
    } catch (e3) { }
    return null;
}

// 把 "ns:path" 转成 Identifier
function resourcesId(str) {
    try { if (typeof Resources !== "undefined" && Resources.id) return Resources.id(str); } catch (e1) { }
    return str;
}

// 立刻停掉正在播的接近音
function stopApproachSound(state) {
    if (state == null) return;
    if (state.snd != null) {
        try { state.snd.abort(); } catch (e0) { }
    }
    state.snd = null;
    state.sndOn = false;
}

// 到站前 CFG_SOUND_SEC 秒开播，到站那一刻硬停
function updateApproachSound(ctx, pids, state, arrivals, nowMs) {
    if (state == null) return;
    if (!CFG_SOUND_ENABLE) { stopApproachSound(state); return; }

    // 板子最上面那趟（头班车）才算"正在接近"
    var a = arrivals ? arrivals.get(0) : null;
    var eta = 0;
    if (a != null && !isPassingTrain(pids, a)) {
        try { eta = a.arrivalTime(); } catch (e1) { eta = 0; }
        if (!eta) { try { eta = a.departureTime(); } catch (e2) { eta = 0; } }
    }
    if (eta <= 0) { stopApproachSound(state); return; }

    // 列车到站（开门那一刻）→ 不管播到哪，立即停
    if (nowMs >= eta) {
        if (state.sndOn) stopApproachSound(state);
        state.sndSpent = eta;
        return;
    }
    if (state.sndOn) return;   // 正在播，交给"到站停"或自然播完收尾

    // 到站前 CFG_SOUND_SEC 秒：播一次
    if (nowMs >= eta - CFG_SOUND_SEC * 1000) {
        // 同一趟车已经播过了（晚点幅度不大时不重复播，免得旋律重启）
        if (state.sndSpent && Math.abs(eta - state.sndSpent) < 120000) return;

        // JCM 2.2+：TickableSoundInstance 可以中途停
        if (typeof TickableSoundInstance !== "undefined") {
            try {
                var snd = TickableSoundInstance.create(CFG_SOUND_ID, "MASTER");
                snd.setSoundVolume(CFG_SOUND_VOLUME);
                snd.setSoundPitch(CFG_SOUND_PITCH);
                snd.setRepeatable(false);
                // 能拿到方块坐标就按位置播（有距离衰减），否则按恒定音量播
                var pos = null;
                try { pos = pids.blockPos(); } catch (e3) { pos = null; }
                if (pos != null) { snd.setRelative(false); snd.setPos(pos); }
                else { snd.setRelative(true); }
                snd.play(ctx);
                state.snd = snd;
                state.sndOn = true;
                state.sndSpent = eta;
                try { print("[jr_board] 接近音开始播放(tickable): " + CFG_SOUND_ID); } catch (p1) { }
                return;
            } catch (e4) {
                state.snd = null;
                state.sndOn = false;
                try { print("[jr_board] 接近音播放失败(tickable): " + e4); } catch (p2) { }
            }
        }

        // JCM 2.1.x 没有 TickableSoundInstance：退回 SoundManager 一次性播放。
        // 停不下来，所以 CFG_SOUND_SEC 要等于音频全长，让它自然收在开门那一刻。
        var sm = soundManagerOf(ctx);
        if (sm == null) {
            try { print("[jr_board] 接近音无法播放：拿不到 SoundManager"); } catch (p3) { }
            return;
        }
        try {
            var sid = resourcesId(CFG_SOUND_ID);
            sm.playLocalSound(sid, CFG_SOUND_VOLUME, CFG_SOUND_PITCH);
            state.snd = null;
            state.sndOn = true;
            state.sndSpent = eta;
            try { print("[jr_board] 接近音开始播放(one-shot): " + CFG_SOUND_ID); } catch (p4) { }
        } catch (e5) {
            state.sndOn = false;
            try { print("[jr_board] 接近音播放失败(one-shot): " + e5); } catch (p5) { }
        }
    }
}

/* 粗略估算一段文字的宽度（单位：1 倍字号下）。MTR/JCM 的自定义字体里
 * 全角/日汉字约 9 单位、拉丁字符约 6 单位，用来给提示条算贴合宽度即可。 */
function textWidthUnits(str) {
    var w = 0;
    for (var i = 0; i < str.length; i++) {
        w += (str.charCodeAt(i) > 0x2E7F) ? 9 : 6;
    }
    return w;
}

/* ---------------- 到站前滚动字幕（行の停車駅は…） ---------------------- */

// 单个字符的宽度单位：日汉字/全角 9，拉丁 6
function charUnit(ch) {
    return ch.charCodeAt(0) > 0x2E7F ? 9 : 6;
}

// 判断这趟车是不是「通过」列车。
// 定义：车经过本站台，但不在本站台停靠（本站不在这趟车的停靠站列表里）。
// MTR 的到站数据没有现成的「通过」字段，所以按这个定义去问它：
//   该车 route 的停靠站表里有本站 → 它停本站，不是通过；
//   整张表里没有本站      → 它只是经过，判为通过。
// 只有连停靠站表都读不到时，才退一步用「到站时刻 == 发车时刻（无停留）」兜底。
function isPassingTrain(pids, a) {
    if (!CFG_PASS_DETECT || a == null) return false;

    var cur = "";
    try {
        var st = pids.station();
        if (st != null) cur = jaOnly("" + st.getName());
    } catch (e3) { cur = ""; }

    var plats = null;
    try {
        var rt = a.route();
        if (rt != null) plats = rt.getPlatforms();
    } catch (e4) { plats = null; }

    var n = 0;
    if (plats != null) {
        try { n = (plats.length !== undefined) ? plats.length : plats.size(); } catch (e5) { n = 0; }
    }

    if (cur !== "" && n > 0) {
        for (var i = 0; i < n; i++) {
            var p = null;
            try { p = plats.get ? plats.get(i) : plats[i]; } catch (e6) { p = null; }
            if (p == null) continue;
            var nm = "";
            try { nm = "" + p.getStationName(); } catch (e7) { nm = ""; }
            if (jaOnly(nm) === cur) return false;   // 停本站 → 不是通过
        }
        return true;                                // 不停本站 → 经过即通过
    }

    // 兜底：读不到停靠站表时，用「停留 0 秒」判断
    var arr = 0, dep = 0;
    try { arr = a.arrivalTime(); } catch (e1) { arr = 0; }
    try { dep = a.departureTime(); } catch (e2) { dep = 0; }
    if (arr && dep && dep <= arr) return true;

    return false;
}

// 通过列车行：只在種別栏画「通過」（英文相位画「Pass」），其余栏留空；
// 到站前 CFG_PASS_SEC 秒内，右侧闪「列車が通過します」/「Train Approaching」。
function drawPassingRow(ctx, W, bY, bH, rowS, nowMs, eta) {
    var parts = langParts(CFG_PASS_TEXT);
    var phase = Math.floor(nowMs / CFG_BLINK_MS) % 2;
    var sType = rowS * 0.92;
    var tyType = bY + (bH - 9 * sType) / 2;

    // 「通過」的英文是 Pass（P 大写），提示语的英文才是 Train Approaching
    var label = (nowMs < eta && phase === 1) ? "Pass" : "通過";
    text(ctx, label, X_TYPE * W, tyType, sType, C_PASS, "left", W_TYPE * W);

    if (!(nowMs < eta)) return;   // 已经通过 → 只留「通過」，不再闪

    var msg = parts[phase % parts.length];
    if (msg === "" || msg === "null") return;

    var zoneL = X_NAME * W;
    var zoneR = X_DELAY * W;
    var bw = zoneR - zoneL;
    var s = rowS * 0.90;
    var ty = bY + (bH - 9 * s) / 2;

    if (phase === 0) {
        // 琥珀底 + 黑字
        rect(ctx, zoneL, bY, bw, bH, C_AMBER);
        text(ctx, msg, zoneL + bw / 2, ty, s, C_BLACK, "center", bw * 0.96);
    } else {
        // 黑底 + 琥珀字
        rect(ctx, zoneL, bY, bw, bH, C_GAP);
        text(ctx, msg, zoneL + bw / 2, ty, s, C_AMBER, "center", bw * 0.96);
    }
}

// 取「本站以后各停靠站」的日文名（来自 SimplifiedRoute.getPlatforms()）
function stopNamesOf(pids, a) {
    var out = [];
    var plats = null;
    try {
        var rt = a.route();
        if (rt == null) return out;
        plats = rt.getPlatforms();
    } catch (e1) { return out; }
    if (plats == null) return out;

    var n = 0;
    try { n = (plats.length !== undefined) ? plats.length : plats.size(); } catch (e2) { n = 0; }
    if (!n) return out;

    var names = [];
    for (var i = 0; i < n; i++) {
        var p = null;
        try { p = plats.get ? plats.get(i) : plats[i]; } catch (e3) { p = null; }
        if (p == null) continue;
        var nm = "";
        try { nm = "" + p.getStationName(); } catch (e4) { nm = ""; }
        if (nm === "" || nm === "null") continue;
        names.push(jaOnly(nm));
    }
    if (!names.length) return out;

    // 从本站的下一站开始列
    var cur = "";
    try {
        var st = pids.station();
        if (st != null) cur = langParts("" + st.getName())[0];
    } catch (e5) { cur = ""; }

    var start = 1;
    if (cur !== "") {
        start = 0;
        for (var k = 0; k < names.length; k++) {
            if (names[k] === cur) { start = k + 1; break; }
        }
    }
    for (var j = start; j < names.length && out.length < CFG_SCROLL_MAX_STOPS; j++) {
        out.push(names[j]);
    }
    return out;
}

// 组装滚动字幕：每个字符带颜色
// 種別（種别色） 行先（深黄） 行の停車駅は（亮绿） 站名（深黄）・（亮绿）…
var LAST_STOPS = [];
function buildScrollChars(pids, a) {
    var chars = [];
    function push(str, color) {
        str = "" + str;
        for (var i = 0; i < str.length; i++) chars.push({ c: str.charAt(i), k: color });
    }

    var rn = "";
    try { rn = "" + a.routeNumber(); } catch (e1) { rn = ""; }
    if (rn === "" || rn === "null") { try { rn = "" + a.routeName(); } catch (e2) { rn = ""; } }
    if (rn === "null") rn = "";
    // 滚动字幕不中英轮换：只取「|」前面的日文侧（「快速|Rapid」→「快速」）
    rn = jaOnly(rn);
    var rc = 0xFFFFFF;
    try { rc = a.routeColor(); } catch (e3) { rc = 0xFFFFFF; }
    if (rn !== "") {
        push(rn, typeColor(rn, rc));
        push(" ", C_RAPID);
    }

    var dest = "";
    try { dest = "" + a.destination(); } catch (e4) { dest = ""; }
    if (dest !== "" && dest !== "null") push(jaOnly(dest), C_RAPID);

    push(CFG_SCROLL_PREFIX, C_GREEN);

    var stops = stopNamesOf(pids, a);
    LAST_STOPS = stops;          // 供诊断日志用
    for (var i = 0; i < stops.length; i++) {
        if (i > 0) push("・", C_GREEN);
        push(stops[i], C_RAPID);
    }
    return chars;
}

function charsUnits(chars) {
    var t = 0;
    for (var i = 0; i < chars.length; i++) t += charUnit(chars[i].c);
    return t;
}

// 到站前的时间线：全部由 arrivalTime 推导，不用额外状态
var DBG_SCROLL_ETA = 0;
function approachPlan(pids, arrivals, nowMs, W, rowS) {
    if (CFG_APPROACH_SEC <= 0) return null;
    var a = arrivals ? arrivals.get(0) : null;
    if (a == null) return null;
    // 通过列车不画「電車がまいります」，也不做停車駅字幕（它不停本站）
    if (isPassingTrain(pids, a)) return null;

    var eta = 0;
    try { eta = a.arrivalTime(); } catch (e1) { eta = 0; }
    if (!eta) return null;

    var t0 = eta - CFG_APPROACH_SEC * 1000;
    if (nowMs < t0) return null;

    var chars = buildScrollChars(pids, a);
    var total = charsUnits(chars);
    // 字幕从右（遅れ 那侧）进场，一直滚到左（種別 那侧）完全出去才算滚完
    var sc = rowS * 0.92;
    var travel = total + (sc > 0 ? W / sc : 0);   // 需要滚过的总宽度（单位）
    var durMs = travel / CFG_SCROLL_SPEED * 1000;
    var scrollStart = t0 + CFG_SCROLL_DELAY_MS;
    var scrollEnd = scrollStart + durMs;

    // 诊断：每趟车只打一次，看停車駅到底取没取到
    if (eta !== DBG_SCROLL_ETA) {
        DBG_SCROLL_ETA = eta;
        try {
            print("[jr_board] 停車駅=" + LAST_STOPS.length + " [" + LAST_STOPS.slice(0, 6).join(",") +
                  "] 字幕字数=" + chars.length + " 滚动时长=" + Math.round(durMs / 1000) + "s");
        } catch (edbg) { }
    }

    return {
        eta: eta,
        chars: chars,
        total: total,
        scrollStart: scrollStart,
        scrollEnd: scrollEnd,
        // 上方横幅：从进窗口一直闪到列车到站（车到站开门就停）
        banner: (nowMs < eta) && (nowMs >= t0),
        // 下方滚动字幕：闪烁 5 秒后开始，滚完就收起
        scroll: (total > 0) && (nowMs >= scrollStart) && (nowMs < scrollEnd),
        offset: (nowMs - scrollStart) / 1000 * CFG_SCROLL_SPEED
    };
}

// 画滚动字幕：逐字定位（超出面板的字符不画，起到裁切效果）。
// 连续的拉丁字符合并成一段画，避免等宽假设让字母挤在一起。
function drawScroll(ctx, plan, W, bY, bH, rowS) {
    var s = rowS * 0.92;
    var ty = bY + (bH - 9 * s) / 2;
    var x = W - plan.offset * s;
    var i = 0;
    while (i < plan.chars.length) {
        var ch = plan.chars[i];
        var w = charUnit(ch.c) * s;
        if (w < 9 * s) {
            // 拉丁串：同色连续合并
            var run = "", color = ch.k, runW = 0, j = i;
            while (j < plan.chars.length &&
                   charUnit(plan.chars[j].c) < 9 &&
                   plan.chars[j].k === color) {
                run += plan.chars[j].c;
                runW += charUnit(plan.chars[j].c) * s;
                j++;
            }
            if (x >= 0 && x + runW <= W) {
                text(ctx, run, x, ty, s, color, "left");
            }
            x += runW;
            i = j;
        } else {
            if (x >= 0 && x + w <= W) {
                text(ctx, ch.c, x, ty, s, ch.k, "left");
            }
            x += w;
            i++;
        }
    }
}

/* 到站前提示：整条横幅盖住「列車名/乗車位置」和「時刻」两栏，
 * 琥珀底黑字 ⇄ 黑底琥珀字 两个画面交替闪。 */
function drawApproach(ctx, W, bY, bH, rowS) {
    var parts = langParts(CFG_APPROACH_TEXT);
    var phase = Math.floor(Date.now() / CFG_BLINK_MS) % 2;
    var msg = parts[phase % parts.length];
    if (msg === "" || msg === "null") return;

    var s = rowS * 0.90;
    var ty = bY + (bH - 9 * s) / 2;

    // 覆盖范围 = 列車名/乗車位置 栏的左边缘 → 時刻 栏的右边缘
    var zoneL = X_NAME * W;
    var zoneR = (X_TIME + W_TIME) * W;
    var bw = zoneR - zoneL;

    if (phase === 0) {
        // 反転画面：琥珀底 + 黑字
        rect(ctx, zoneL, bY, bw, bH, C_AMBER);
        text(ctx, msg, zoneL + bw / 2, ty, s, C_BLACK, "center", bw * 0.96);
    } else {
        // 通常画面：黑底 + 琥珀字（底色必须不透明，否则底下的车厢数/时刻会透出来）
        rect(ctx, zoneL, bY, bw, bH, C_GAP);
        text(ctx, msg, zoneL + bw / 2, ty, s, C_AMBER, "center", bw * 0.96);
    }
}

/* ---------------------------- 表头 ------------------------------------- */

function drawHeader(ctx, pids, W, H, headerH, rows) {
    var arrivals = pids.arrivals();
    var first = arrivals ? arrivals.get(0) : null;

    // ---- 表头主标题：线路名称（日文大字 + 下方英文）----
    // 优先读第一条到站的线路名（MTR 里写成「JR神戸線|JR Kōbe Line」），
    // 取不到再退回 route 名称，最后才退回站名。
    var headName = "";
    if (first != null) {
        try { headName = "" + first.routeName(); } catch (e1) { headName = ""; }
        if (headName === "" || headName === "null") {
            try {
                var rt = first.route();
                if (rt != null) headName = "" + rt.getName();
            } catch (e2) { headName = ""; }
        }
    }
    if (headName === "" || headName === "null") {
        try {
            var st = pids.station();
            if (st != null) headName = "" + st.getName();
        } catch (e0) { headName = ""; }
    }
    if (headName === "null") headName = "";

    var headParts = langParts(headName);
    var headJa = headParts[0];
    var headEn = headParts.length > 1 ? headParts[1] : "";

    // ---- 目的地一览 ----
    var dJa = [], dEn = [];
    var hasEn = false;
    var hNow = Date.now();
    if (arrivals) {
        for (var i = 0; i < rows; i++) {
            var a = arrivals.get(i);
            if (a == null) continue;
            // 明天的车次不算进「方面」表头
            var ht = 0;
            try { ht = a.departureTime(); } catch (eh0) { ht = 0; }
            if (!ht) { try { ht = a.arrivalTime(); } catch (eh1) { ht = 0; } }
            if (ht && !isSameDay(ht, hNow)) continue;
            var d = "";
            try { d = "" + a.destination(); } catch (e4) { continue; }
            if (d === "" || d === "null") continue;
            var p = langParts(d);
            if (p.length > 1) hasEn = true;
            if (dJa.indexOf(p[0]) < 0) dJa.push(p[0]);
            var en = p.length > 1 ? p[1] : p[0];
            if (dEn.indexOf(en) < 0) dEn.push(en);
            if (dJa.length >= CFG_HEADER_DEST_MAX) break;
        }
    }

    var destJa = dJa.length ? dJa.join("・") + " 方面" : "";
    var destEn = (hasEn && dEn.length) ? "for " + dEn.join(", ") : "";

    // ---- 站台号 ----
    var pLeft = "", pRight = "", pAll = [];
    try {
        var plats = arrivals.platforms();
        var n = 0;
        try { n = plats.size(); } catch (e5) { n = 0; }
        for (var pi = 0; pi < n; pi++) {
            var pn = "";
            try { pn = "" + plats.get(pi).getName(); } catch (epn) { pn = ""; }
            if (pn === "" || pn === "null") continue;
            if (pAll.indexOf(pn) < 0) pAll.push(pn);
        }
        if (pAll.length > 0) {
            pLeft = pAll[0];
            if (pAll.length > 1) pRight = pAll[pAll.length - 1];
        }
    } catch (e6) { pLeft = ""; pRight = ""; pAll = []; }

    var numS = Math.min(1.35, headerH * 0.44 / 9);
    var lineS = Math.min(1.0, headerH * 0.38 / 9);
    var lineEnS = lineS * 0.58;
    var destS = lineS * 0.85;

    var isConcourse = (CFG_MODE === "concourse");

    // 站台号：站台版左右各一个大数字；站厅版把框选站台全部排成「1・2」放在左上
    if (isConcourse) {
        if (pAll.length > 0) {
            text(ctx, cycle(pAll.join("・")), W * 0.022, H * 0.034, numS, C_WHITE, "left", W * 0.20);
        }
    } else {
        if (pLeft !== "") {
            text(ctx, cycle(pLeft), W * 0.022, H * 0.034, numS, C_WHITE, "left", W * 0.07);
        }
        if (pRight !== "" && pRight !== pLeft) {
            text(ctx, cycle(pRight), W * 0.978, H * 0.034, numS, C_WHITE, "right", W * 0.07);
        }
    }

    // 线路名（左）+ 目的地（右）；站厅版线路名给左侧站台串让出位置
    var headX = isConcourse ? 0.22 : 0.115;
    if (headJa) {
        text(ctx, headJa, W * headX, H * 0.036, lineS, C_WHITE, "left", W * 0.26);
    }
    if (headEn) {
        text(ctx, headEn, W * headX, H * 0.036 + 9 * lineS + H * 0.008,
             lineEnS, C_WHITE, "left", W * 0.30);
    }
    if (destJa) {
        text(ctx, destJa, W * 0.885, H * 0.040, destS, C_WHITE, "right", W * 0.45);
    }
    if (destEn) {
        text(ctx, destEn, W * 0.885, H * 0.040 + 9 * destS + H * 0.008,
             destS * 0.62, C_WHITE, "right", W * 0.46);
    }
}


