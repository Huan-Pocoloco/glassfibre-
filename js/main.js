/* Glassfibre & Allied Industries — shared scripts */
(function () {
    'use strict';


    /* --- page loader (animated logo) --- */
    (function () {
        var loader = document.getElementById('loader');
        if (!loader) return;
        var bar = loader.querySelector('.loader-bar span');
        var pctEl = document.getElementById('loader-pct');
        var seen = false;
        try { seen = sessionStorage.getItem('gfLoaderSeen') === '1'; } catch (e) {}
        var minTime = seen ? 500 : 2000;          // full show on first visit, quick after
        var startT = Date.now();
        var loaded = document.readyState === 'complete';
        var pct = 0;

        window.addEventListener('load', function () { loaded = true; });
        setTimeout(function () { loaded = true; }, 5000);   // don't wait forever for slow images

        var tick = setInterval(function () {
            var target = loaded ? 100 : 90;
            pct = Math.min(target, pct + Math.max(1, (target - pct) * 0.06));
            if (bar) bar.style.width = pct + '%';
            if (pctEl) pctEl.textContent = Math.floor(pct);
            if (pct >= 100 && Date.now() - startT >= minTime) {
                clearInterval(tick);
                finish();
            }
        }, 30);

        function finish() {
            loader.classList.add('done');
            document.body.classList.remove('is-loading');
            try { sessionStorage.setItem('gfLoaderSeen', '1'); } catch (e) {}
            setTimeout(function () { loader.classList.add('gone'); }, 1300);
        }

        // returning with the browser Back button: no loader
        window.addEventListener('pageshow', function (e) {
            if (e.persisted) { clearInterval(tick); finish(); }
        });
    })();

    var header = document.querySelector('.top-bar');
    var toTop = document.querySelector('.to-top');

    /* --- shrinking header + back-to-top --- */
    function onScroll() {
        var y = window.scrollY || document.documentElement.scrollTop;
        if (header) header.classList.toggle('scrolled', y > 80);
        if (toTop) toTop.classList.toggle('show', y > 500);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTop) {
        toTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* --- mobile menu --- */
    var toggle = document.querySelector('.menu-toggle');
    if (toggle && header) {
        toggle.addEventListener('click', function () {
            var open = header.classList.toggle('menu-open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }

    // On mobile, tapping "Products" opens its sub-menu instead of jumping
    document.querySelectorAll('.nav-links li.dropdown > a').forEach(function (link) {
        link.addEventListener('click', function (e) {
            if (window.matchMedia('(max-width: 900px)').matches) {
                e.preventDefault();
                link.parentElement.classList.toggle('open');
            } else if (link.getAttribute('href') === '#') {
                e.preventDefault();
            }
        });
    });

    /* --- highlight current page in nav --- */
    var page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(function (a) {
        if (a.getAttribute('href') === page) {
            a.classList.add('active');
            var parent = a.closest('li.dropdown');
            if (parent) parent.querySelector('a').classList.add('active');
        }
    });

    /* --- scroll reveal (fade-up) --- */
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var revealObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealObs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        revealEls.forEach(function (el) { revealObs.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('visible'); });
    }

    /* --- number counters (data-target) --- */
    var counters = document.querySelectorAll('[data-count]');
    if (counters.length && 'IntersectionObserver' in window) {
        var countObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                var end = parseInt(el.getAttribute('data-count'), 10);
                var start = parseInt(el.getAttribute('data-from') || '0', 10);
                var duration = 2000;
                var steps = duration / 50;
                var inc = (end - start) / steps;
                var cur = start;
                var timer = setInterval(function () {
                    cur += inc;
                    el.textContent = Math.floor(cur);
                    if (cur >= end) {
                        el.textContent = end;
                        clearInterval(timer);
                    }
                }, 50);
                countObs.unobserve(el);
            });
        }, { threshold: 0.5 });
        counters.forEach(function (c) { countObs.observe(c); });
    } else {
        counters.forEach(function (c) { c.textContent = c.getAttribute('data-count'); });
    }

    /* --- slideshow (home) --- */
    var slides = document.getElementsByClassName('mySlides');
    if (slides.length) {
        var dots = document.getElementsByClassName('dot');
        var slideIndex = 1;
        var timer;

        var showSlides = function (n) {
            if (n > slides.length) slideIndex = 1;
            if (n < 1) slideIndex = slides.length;
            for (var i = 0; i < slides.length; i++) slides[i].style.display = 'none';
            for (var j = 0; j < dots.length; j++) dots[j].classList.remove('active');
            slides[slideIndex - 1].style.display = 'block';
            if (dots[slideIndex - 1]) dots[slideIndex - 1].classList.add('active');
        };

        var restart = function () {
            clearInterval(timer);
            timer = setInterval(function () { showSlides(slideIndex += 1); }, 4000);
        };

        window.plusSlides = function (n) { showSlides(slideIndex += n); restart(); };
        window.currentSlide = function (n) { showSlides(slideIndex = n); restart(); };

        showSlides(slideIndex);
        restart();
    }

    /* --- gallery lightbox (product pages) --- */
    var gallery = document.querySelectorAll('.gallery-item img');
    if (gallery.length) {
        var box = document.createElement('div');
        box.className = 'lightbox';
        box.innerHTML = '<button class="lightbox-close" aria-label="Close">&times;</button><img alt="">';
        document.body.appendChild(box);
        var boxImg = box.querySelector('img');
        var close = function () { box.classList.remove('open'); };

        gallery.forEach(function (img) {
            img.parentElement.addEventListener('click', function () {
                boxImg.src = img.src;
                boxImg.alt = img.alt;
                box.classList.add('open');
            });
        });
        box.addEventListener('click', function (e) { if (e.target !== boxImg) close(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    }

    /* --- contact form: opens the visitor's email app with the message --- */
    var form = document.getElementById('enquiry');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var v = function (id) { return (document.getElementById(id).value || '').trim(); };
            var body = 'Name: ' + v('name') + '\nEmail: ' + v('email') +
                (v('phone') ? '\nPhone: ' + v('phone') : '') + '\n\n' + v('message');
            window.location.href = 'mailto:sales@glassfibre.in?subject=' +
                encodeURIComponent(v('subject') || 'Website enquiry') +
                '&body=' + encodeURIComponent(body);
        });
    }

    /* --- footer year --- */
    var yr = document.getElementById('year');
    if (yr) yr.textContent = new Date().getFullYear();
})();
