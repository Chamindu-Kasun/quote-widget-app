(function () {
    if (window.__quoteWidgetLoaded) return;
    window.__quoteWidgetLoaded = true;

    const CONFIG = {
        apiUrl: (function () {
            return '/api/random-quote';
        })(),
        position: 'bottom-right',
        icon: '🐦',
        lottieUrl: null,
        autoHideMs: 5000
    };

    // Create element with styles
    function el(tag, styles) {
        const e = document.createElement(tag);
        if (styles) Object.assign(e.style, styles);
        return e;
    }

    // Read attributes from the <script> tag that loaded this file
    try {
        const scripts = document.getElementsByTagName('script');
        const me = scripts[scripts.length - 1];
        if (me) {
            const api = me.getAttribute('data-api');
            const pos = me.getAttribute('data-position');
            const icon = me.getAttribute('data-icon');
            const hide = me.getAttribute('data-autohide');
            if (api) CONFIG.apiUrl = api;
            if (pos) CONFIG.position = pos;
            if (icon) CONFIG.icon = icon;
            if (hide) CONFIG.autoHideMs = parseInt(hide, 10) || CONFIG.autoHideMs;
        }
    } catch (e) { }

    // Icon container
    const iconBox = el('div', {
        position: 'fixed',
        cursor: 'pointer',
        zIndex: 2147483647,
        fontSize: '30px',
        padding: '10px',
        borderRadius: '50%',
        boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
        background: '#f0f0f0',
        color: '#fff',
        transition: 'all 0.25s ease',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '50px',
        height: '50px'
    });
    iconBox.classList.add('quote-icon');

        // Lottie container
    const lottieContainer = el('div', {
        width: '100%',
        height: '100%'
    });
    lottieContainer.id = 'quote-widget-lottie';

    // Popup container
    const popup = el('div', {
        position: 'fixed',
        zIndex: 2147483646,
        width: '300px',
        maxHeight: '60vh',
        overflowY: 'auto',
        padding: '20px',
        borderRadius: '16px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.35)',
        background: '#3d3d3dff',
        color: '#f9f9f9',
        display: 'none',
        fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial',
        lineHeight: '1.5',
        fontSize: '16px',
        textAlign: 'justify',
        whiteSpace: 'pre-wrap',
    });
    popup.classList.add('quote-popup');

    // Initialize icon content
    function initializeIcon() {
        if (CONFIG.lottieUrl && window.lottie) {
            // Use Lottie animation
            iconBox.innerHTML = '';
            iconBox.appendChild(lottieContainer);
            
            lottie.loadAnimation({
                container: lottieContainer,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path: CONFIG.lottieUrl
            });
        } else {
            // Fallback to emoji
            iconBox.textContent = CONFIG.icon;
        }
    }

    //styles
    const style = document.createElement('style');
    style.textContent = `
  /* === Scrollbar === */
  .quote-popup::-webkit-scrollbar {
    width: 6px;
        display: none;
  }
  .quote-popup::-webkit-scrollbar-track {
    background: #2b2b2b;
    border-radius: 10px;
  }
  .quote-popup::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, #555, #999);
    border-radius: 10px;
  }
  .quote-popup::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(180deg, #666, #aaa);
  }

  /* === Icon Animation === */
    @keyframes wiggle {
      0%, 100% { transform: rotate(0deg) scale(1); }
      25% { transform: rotate(10deg) scale(1.1); }
      50% { transform: rotate(-10deg) scale(1.1); }
      75% { transform: rotate(8deg) scale(1.05); }
    }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }

    .quote-icon {
      animation: float 2.5s ease-in-out infinite;
      box-shadow: 0 0 10px rgba(249, 249, 250, 0.5);
    }

  .quote-icon:hover {
    animation: wiggle 0.6s ease-in-out;
  }

  /* Popup fade animation */
  .quote-popup {
    transition: opacity 0.25s ease, transform 0.25s ease;
    transform: translateY(10px);
          opacity: 0;
  }
  .quote-popup.show {
    opacity: 1 !important;
    transform: translateY(0);
  }
`;
    document.head.appendChild(style);

    // Position
    function applyPosition(pos) {
        const p = pos || CONFIG.position;
        [iconBox, popup].forEach(el => {
            el.style.bottom = '';
            el.style.top = '';
            el.style.left = '';
            el.style.right = '';
        });

        if (p === 'bottom-right') {
            iconBox.style.bottom = '20px';
            iconBox.style.right = '20px';
            popup.style.bottom = '70px';
            popup.style.right = '20px';
        } else if (p === 'bottom-left') {
            iconBox.style.bottom = '20px';
            iconBox.style.left = '20px';
            popup.style.bottom = '70px';
            popup.style.left = '20px';
        } else if (p === 'top-right') {
            iconBox.style.top = '20px';
            iconBox.style.right = '20px';
            popup.style.top = '70px';
            popup.style.right = '20px';
        } else if (p === 'top-left') {
            iconBox.style.top = '20px';
            iconBox.style.left = '20px';
            popup.style.top = '70px';
            popup.style.left = '20px';
        }
    }

    applyPosition(CONFIG.position);

    iconBox.textContent = CONFIG.icon;
    iconBox.setAttribute('aria-label', 'Quote widget');

    document.addEventListener('DOMContentLoaded', () => {
        // ensure body exists
        (document.body || document.documentElement).appendChild(iconBox);
        (document.body || document.documentElement).appendChild(popup);
    });

    // Show popup
    function showPopup(html) {
        popup.innerHTML = html;
        popup.style.display = 'block';
        setTimeout(() => popup.classList.add('show'), 10);
    }

    // Hide popup
    function hidePopup() {
        popup.classList.remove('show');
        setTimeout(() => {
            popup.style.display = 'none';
        }, 200);
    }

    // Close popup when clicking outside
    document.addEventListener('click', function (event) {
        const isClickInsidePopup = popup.contains(event.target);
        const isClickOnIcon = iconBox.contains(event.target);

        if (!isClickInsidePopup && !isClickOnIcon) {
            hidePopup();
        }
    });

    // Click handler: fetch quote
    iconBox.addEventListener('click', function () {
        iconBox.style.transform = 'scale(0.98)';
        setTimeout(() => (iconBox.style.transform = ''), 120);

        fetch(CONFIG.apiUrl, { method: 'GET', mode: 'cors' })
            .then(r => {
                if (!r.ok) throw new Error('Network response was not ok');
                return r.json();
            })
            .then(data => {
                const author = data.author
                    ? `<div style="font-weight:700;margin-bottom:6px">${escapeHtml(data.author)}</div>`
                    : '';

                const text = data.text
                    ? `<div style="font-size:15px; margin-top:6px;">${escapeHtmlWithLinks(data.text)}</div>`
                    : '<div>No quote</div>';

                showPopup(author + text);
            })
            .catch(err => {
                showPopup('<div style="font-weight:700">⚠️ Error</div><div>Unable to get quote</div>');
                console.error('Quote widget error:', err);
            });
    });

    // Escape HTML helper
    function escapeHtmlWithLinks(s) {
        if (!s) return s;

        // Escape HTML to stay safe
        let safe = String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');

        // Detect links and convert to clickable
        safe = safe.replace(
            /(https?:\/\/[^\s]+)/g,
            '<a href="$1" target="_blank" rel="noopener noreferrer" style="color:#60a5fa;text-decoration:none;">$1</a>'
        );

        return safe;
    }

    // expose a simple API to reposition or change icon at runtime
    window.__quoteWidget = {
        setPosition: function (pos) { applyPosition(pos); },
        setIcon: function (i) { iconBox.textContent = i; },
        setApiUrl: function (url) { CONFIG.apiUrl = url; }
    };

    // Append immediately if DOM already ready
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        (document.body || document.documentElement).appendChild(iconBox);
        (document.body || document.documentElement).appendChild(popup);
    }
})();
