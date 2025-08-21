// ==UserScript==
// @name         One Oracle
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Encode backslashes, clean URLs, and open reports in new tab
// @match        http://192.168.10.10:7778/*
// @match        http://rep.pic-pal.ps:*/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    console.log('🚀 PIC-PAL Oracle Helper loaded');

    const currentUrl = window.location.href;

    // 🔐 Encode backslashes in 'form=' parameter
    if (currentUrl.includes('form=.\\\\') && !currentUrl.includes('%5C')) {
        const encodedUrl = currentUrl.replace(/\\\\/g, '%5C');
        if (sessionStorage.getItem('url_encoded') !== 'true') {
            sessionStorage.setItem('url_encoded', 'true');
            window.location.replace(encodedUrl);
            return;
        } else {
            sessionStorage.removeItem('url_encoded');
        }
    }

    // 🧹 Clean up URL after frmservlet or rwservlet
    if (currentUrl.includes('frmservlet')) {
        const baseUrl = currentUrl.split('frmservlet')[0] + 'frmservlet';
        history.replaceState(null, '', baseUrl);
    } else if (currentUrl.includes('rwservlet')) {
        const baseUrlr = currentUrl.split('rwservlet')[0] + 'rwservlet';
        history.replaceState(null, '', baseUrlr);
    }

    /* 🛡️ Warn before closing Oracle Forms tab
    window.addEventListener('beforeunload', function (e) {
        e.preventDefault();
        e.returnValue = 'Closing this tab will log you out of the application.';
    }); */

    // 🧠 Override window.open for report URLs only
    const originalOpen = window.open;
    window.open = function (url, target, features) {
        if (url && url.includes('rep.pic-pal.ps') || url && url.includes('archiving.pic-pal.ps')) {
            console.log('📄 Opening report in new tab');
            return originalOpen.call(this, url, '_blank', features);
        }
        // Default behavior for other URLs
        window.location.href = url;
    };

    // 🖱️ Intercept clicks on report links/buttons
    document.addEventListener('click', function (e) {
        let target = e.target;

        // Direct link
        if (target.href && target.href.includes('rep.pic-pal.ps')) {
            e.preventDefault();
            window.open(target.href, '_blank');
            console.log('✅ Report opened in new tab');
            return;
        }

        // Onclick handler with report URL
        if (target.onclick) {
            let onclickStr = target.onclick.toString();
            if (onclickStr.includes('rep.pic-pal.ps')) {
                e.preventDefault();
                let match = onclickStr.match(/['\"](http[^'\"]*rep\\.pic-pal\\.ps[^'\"]*)['\"]/);
                if (match) {
                    window.open(match[1], '_blank');
                    console.log('✅ Report opened in new tab');
                }
                return;
            }
        }
    }, true);

    console.log('✅ PIC-PAL Oracle Helper is active!');
    //
    const style = document.createElement('style');
    style.innerHTML = `
        input, textarea {
            unicode-bidi: plaintext !important;
            direction: ltr !important;
            font-family: Arial, sans-serif !important;
        }
    `;
    document.head.appendChild(style);
    //
})();
