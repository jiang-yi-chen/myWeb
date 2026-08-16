/* 江奕辰 · 个人主页交互脚本 */
(function () {
    "use strict";

    /* ===== 1. 片头进入 ===== */
    var intro = document.getElementById("intro");
    var introEnter = document.getElementById("introEnter");
    document.body.classList.add("intro-locked");

    function enterSite() {
        if (!intro) return;
        intro.classList.add("hide");
        document.body.classList.remove("intro-locked");
        document.body.classList.add("entered");
        setTimeout(function () { intro.remove(); }, 1100);
        // 进入后触发首屏动画
        triggerRevealsInView();
    }
    if (introEnter) {
        introEnter.addEventListener("click", enterSite);
        intro.addEventListener("click", function (e) {
            // 片头放完后任意点击也可进入
            if (Date.now() - introStartTime > 4500) enterSite();
        });
    }
    var introStartTime = Date.now();

    /* ===== 2. 时间码 & 时钟 ===== */
    var timecodeEl = document.getElementById("timecode");
    var navTimeEl = document.getElementById("navTime");
    var frame = 0;

    function pad(n, l) { n = String(n); while (n.length < l) n = "0" + n; return n; }

    function tick() {
        var d = new Date();
        var hh = pad(d.getHours(), 2);
        var mm = pad(d.getMinutes(), 2);
        var ss = pad(d.getSeconds(), 2);
        var ff = pad(frame, 2);
        frame = (frame + 1) % 24;
        if (timecodeEl) timecodeEl.textContent = hh + ":" + mm + ":" + ss + ":" + ff;
        if (navTimeEl) navTimeEl.textContent = hh + ":" + mm;
    }
    setInterval(tick, 1000 / 24);
    tick();

    /* ===== 3. 导航滚动样式 ===== */
    var nav = document.getElementById("nav");
    window.addEventListener("scroll", function () {
        if (!nav) return;
        if (window.scrollY > 60) nav.classList.add("scrolled");
        else nav.classList.remove("scrolled");
    });

    /* ===== 4. 滚动淡入 ===== */
    var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

    function triggerRevealsInView() {
        var wh = window.innerHeight;
        reveals.forEach(function (el) {
            var rect = el.getBoundingClientRect();
            if (rect.top < wh * 0.85) el.classList.add("in");
        });
    }

    if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    en.target.classList.add("in");
                    io.unobserve(en.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -10% 0px" });
        reveals.forEach(function (el) { io.observe(el); });
    } else {
        window.addEventListener("scroll", triggerRevealsInView, { passive: true });
        triggerRevealsInView();
    }

    /* ===== 5. 英雄区视差 + 鼠标光晕 ===== */
    var heroBg = document.getElementById("heroBg");
    var hero = document.getElementById("hero");
    if (hero && heroBg) {
        window.addEventListener("scroll", function () {
            var y = window.scrollY;
            if (y < window.innerHeight) {
                heroBg.style.transform = "translateY(" + (y * 0.3) + "px)";
            }
        }, { passive: true });

        hero.addEventListener("mousemove", function (e) {
            var r = hero.getBoundingClientRect();
            var x = (e.clientX - r.left) / r.width - 0.5;
            var y = (e.clientY - r.top) / r.height - 0.5;
            heroBg.style.backgroundPosition =
                (50 + x * 8) + "% " + (50 + y * 8) + "%";
        });
    }

    /* ===== 6. 英雄区引言轮播（电影字幕感）===== */
    var heroQuote = document.getElementById("heroQuote");
    var quotes = [
        "我们不是在追逐机器，而是在镜子中重新认识自己。",
        "把一个想法，从模糊讲到清晰，就是一次创作。",
        "代码是写给人的，顺便让机器也读懂。",
        "好奇心，是这个时代最贵的显卡。",
        "在AI的洪流里，做一个会游泳的人。"
    ];
    var qIndex = 0;
    setInterval(function () {
        if (!heroQuote) return;
        qIndex = (qIndex + 1) % quotes.length;
        heroQuote.style.opacity = "0";
        heroQuote.style.transform = "translateY(10px)";
        heroQuote.style.transition = "opacity .6s ease, transform .6s ease";
        setTimeout(function () {
            heroQuote.textContent = "“" + quotes[qIndex] + "”";
            heroQuote.style.opacity = "1";
            heroQuote.style.transform = "translateY(0)";
        }, 600);
    }, 6000);

    /* ===== 7. 平滑锚点（处理 letterbox 偏移）===== */
    var links = document.querySelectorAll(".nav-link");
    links.forEach(function (link) {
        link.addEventListener("click", function (e) {
            var href = link.getAttribute("href");
            if (!href || href.charAt(0) !== "#") return;
            var target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            var top = target.getBoundingClientRect().top + window.scrollY - 80;
            window.scrollTo({ top: top, behavior: "smooth" });
        });
    });

    /* ===== 8. 键盘 Enter 跳过片头 ===== */
    document.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && document.body.contains(intro)) enterSite();
    });
})();
