/* =============================================
   家庭记忆站 · 交互脚本
   ============================================= */

(function () {
  'use strict';

  /* ---- 1. 年份计数 ---- */
  (function initYearsCount() {
    const el = document.getElementById('yearsCount');
    if (!el) return;
    const birthYear = 1969; // 妈妈出生年份
    const now = new Date();
    const years = now.getFullYear() - birthYear;
    el.textContent = years;
  })();

  /* ---- 2. Intersection Observer：滚动显现 ---- */
  (function initReveal() {
    if (!('IntersectionObserver' in window)) {
      // 降级：直接显示所有元素
      document.querySelectorAll('.reveal').forEach(function (el) {
        el.classList.add('visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // 显现后不再观察，避免重复触发
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    document.querySelectorAll('.reveal').forEach(function (el) {
      observer.observe(el);
    });
  })();

  /* ---- 3. 锚点导航高亮 ---- */
  (function initNavHighlight() {
    var navLinks = document.querySelectorAll('.nav-link');
    var sections = document.querySelectorAll('.module[id]');

    if (!navLinks.length || !sections.length) return;

    var isScrolling = false;
    var scrollTimeout;

    // 节流：滚动时不去高亮，滚动停止后才更新
    window.addEventListener(
      'scroll',
      function () {
        clearTimeout(scrollTimeout);
        isScrolling = true;
        scrollTimeout = setTimeout(function () {
          isScrolling = false;
          updateActiveNav();
        }, 80);
      },
      { passive: true }
    );

    function updateActiveNav() {
      var scrollY = window.scrollY + window.innerHeight * 0.3;

      var currentId = '';
      sections.forEach(function (section) {
        if (scrollY >= section.offsetTop) {
          currentId = section.id;
        }
      });

      navLinks.forEach(function (link) {
        var target = link.getAttribute('data-target') || link.getAttribute('href').replace('#', '');
        if (target === currentId) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }

    // 初始化
    updateActiveNav();
  })();

  /* ---- 4. 移动端导航菜单 ---- */
  (function initMobileNav() {
    var toggle = document.getElementById('navToggle');
    var links = document.getElementById('navLinks');
    if (!toggle || !links) return;

    toggle.addEventListener('click', function () {
      var isOpen = links.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    // 点击链接后关闭菜单
    links.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    // 点击页面其他区域关闭菜单
    document.addEventListener('click', function (e) {
      if (!links.contains(e.target) && !toggle.contains(e.target)) {
        links.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  })();

  /* ---- 5. 相册灯箱 ---- */
  (function initLightbox() {
    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightboxImg');
    var lightboxCaption = document.getElementById('lightboxCaption');
    var closeBtn = document.getElementById('lightboxClose');

    if (!lightbox) return;

    // 点击图片打开灯箱
    document.querySelectorAll('.gallery-item').forEach(function (item) {
      item.addEventListener('click', function () {
        var img = item.querySelector('img');
        var caption = item.querySelector('.gallery-caption');
        if (!img) return;

        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightboxCaption.textContent = caption ? caption.textContent : '';
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    });

    // 关闭灯箱
    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
      // 清空 src 避免下次闪烁
      setTimeout(function () {
        lightboxImg.src = '';
      }, 400);
    }

    closeBtn.addEventListener('click', closeLightbox);

    // 点击背景关闭
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    // ESC 键关闭
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) {
        closeLightbox();
      }
    });
  })();

  /* ---- 6. 留言墙（localStorage） ---- */
  (function initGuestbook() {
    var form = document.getElementById('guestbookForm');
    var entriesEl = document.getElementById('guestbookEntries');
    if (!form || !entriesEl) return;

    var STORAGE_KEY = 'family_memory_guestbook';

    function loadEntries() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      } catch (e) {
        return [];
      }
    }

    function saveEntries(entries) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    }

    function formatDate() {
      var d = new Date();
      var m = d.getMonth() + 1;
      var day = d.getDate();
      return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
    }

    function renderEntries() {
      var entries = loadEntries();
      if (entries.length === 0) {
        entriesEl.innerHTML = '<p class="guestbook-empty">还没有留言。成为第一个留言的人吧。</p>';
        return;
      }

      // 最新的在前面
      var html = '';
      entries.slice().reverse().forEach(function (entry) {
        html +=
          '<div class="guestbook-entry">' +
          '<div class="guestbook-entry-name">' +
          escapeHtml(entry.name) +
          ' <span style="font-weight:300;font-size:0.75rem;color:var(--color-text-muted)">' +
          entry.date +
          '</span>' +
          '</div>' +
          '<div class="guestbook-entry-text">' +
          escapeHtml(entry.text) +
          '</div>' +
          '</div>';
      });
      entriesEl.innerHTML = html;
    }

    function escapeHtml(str) {
      var div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameInput = document.getElementById('guestName');
      var textInput = document.getElementById('guestText');
      if (!nameInput || !textInput) return;

      var name = nameInput.value.trim();
      var text = textInput.value.trim();

      if (!name || !text) {
        alert('请填写名字和留言内容。');
        return;
      }

      var entries = loadEntries();
      entries.push({
        name: name,
        text: text,
        date: formatDate()
      });
      saveEntries(entries);
      renderEntries();

      // 清空表单
      nameInput.value = '';
      textInput.value = '';
      nameInput.focus();
    });

    // 初始化渲染
    renderEntries();
  })();

})();
