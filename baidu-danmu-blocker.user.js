// ==UserScript==
// @name         百度弹幕互动屏蔽器（弹幕+正在热议+评论）
// @namespace    baidu-danmu-blocker-local
// @version      1.2.0
// @description  屏蔽百度搜索结果页的「弹幕互动」模块和「正在热议」评论卡片，以及百度资讯页（mbd.baidu.com）底部评论区，让搜索结果保持干净。整卡隐藏不留空白，不发送请求、不碰登录态。开关：油猴菜单「屏蔽开关」或面板启用/禁用。
// @author       assistant
// @match        *://www.baidu.com/*
// @match        *://mbd.baidu.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_addStyle
// @license      MIT
// ==/UserScript==

/*
 * 百度弹幕互动屏蔽器 — 油猴用户脚本 v1.2.0
 * 由 Chrome 扩展 v1.2.0（content.js + styles.css）逐函数转化。
 * 屏蔽逻辑与扩展版完全一致，仅「开关来源」从 chrome.storage 改为 GM。
 *
 * 安装：油猴面板 → 管理面板 → 实用工具 → 导入符合规则的文件 / 或拖入本 .user.js
 * 开关：油猴菜单里点击「屏蔽开关：开/关」，或直接在油猴面板禁用本脚本。
 */

(function () {
  'use strict';

  const CONFIG = {
    checkInterval: 500,
    maxRetries: 80,
  };
  let retryCount = 0;
  let observer = null;

  // ============================================================
  //  开关（GM 持久化，油猴菜单切换；默认开，取不到也按开处理）
  // ============================================================
  function readEnabled() {
    try {
      if (typeof GM_getValue === 'function') {
        return GM_getValue('bdblocker_enabled', true) !== false;
      }
    } catch (e) {}
    return true;
  }

  CONFIG.enabled = readEnabled();

  try {
    if (typeof GM_registerMenuCommand === 'function') {
      GM_registerMenuCommand('屏蔽开关：' + (CONFIG.enabled ? '开（点击关闭）' : '关（点击开启）'), function () {
        const next = !readEnabled();
        try {
          if (typeof GM_setValue === 'function') GM_setValue('bdblocker_enabled', next);
        } catch (e) {}
        location.reload();
      });
    }
  } catch (e) {}

  // ============================================================
  //  CSS 预隐藏（与扩展 styles.css 逐字节一致，用 GM_addStyle 注入）
  // ============================================================
  const BLOCK_CSS = `
/* 百度弹幕互动屏蔽器 - CSS 预隐藏规则（v1.5 通用版） */

/* ========================================================== */
/*  弹幕屏蔽（百度搜索页）                                      */
/* ========================================================== */

[class*="danmu-box"],
[class*="danmaku"] {
  display: none !important;
  visibility: hidden !important;
  height: 0 !important;
  overflow: hidden !important;
  margin: 0 !important;
  padding: 0 !important;
}

[class*="danmu"] {
  display: none !important;
}

[data-module*="danmu"],
[data-tpl*="danmu"] {
  display: none !important;
}

/* ========================================================== */
/*  评论区屏蔽（mbd.baidu.com）                                */
/* ========================================================== */

#page-comment,
[class*="xcp-publish"],
[class*="xcp-list"],
[class*="xcp-item"] {
  display: none !important;
  visibility: hidden !important;
  height: 0 !important;
  overflow: hidden !important;
  min-height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
}

/* ========================================================== */
/*  「正在热议」评论卡片整卡隐藏（www.baidu.com 搜索页）        */
/*  锚点 tpl="rel_opinion_san" 全页唯一，不伤普通结果          */
/* ========================================================== */

div.result-op[tpl="rel_opinion_san"],
[tpl="rel_opinion_san"],
[m-name^="mirror-san/app/rel_opinion_san"],
[mu^="https://events.baidu.com/search/attitude"] {
  display: none !important;
  visibility: hidden !important;
  height: 0 !important;
  overflow: hidden !important;
  margin: 0 !important;
  padding: 0 !important;
}
`;

  // ============================================================
  //  弹幕屏蔽（百度搜索页 www.baidu.com）
  // ============================================================

  function hideDanmuElements() {
    if (!location.hostname.includes('www.baidu.com')) return 0;
    let count = 0;

    const sels = [
      '[class*="danmu-box"]',
      '[class*="danmaku"]',
      '[data-module*="danmu"]',
      '[data-tpl*="danmu"]',
      '[aria-label*="弹幕"]',
    ];

    sels.forEach((sel) => {
      try {
        document.querySelectorAll(sel).forEach((el) => {
          if (el.offsetHeight > 0 || el.offsetParent !== null) {
            el.style.setProperty('display', 'none', 'important');
            count++;
          }
        });
      } catch (e) {}
    });

    const rightCol = document.getElementById('content_right');
    if (rightCol) {
      rightCol.querySelectorAll('[class*="danmu"]').forEach((el) => {
        const mod = el.closest('.c-container, .result-op, .cr-content') || el;
        mod.style.setProperty('display', 'none', 'important');
        try { mod.remove(); } catch (e) {}
        count++;
      });
    }

    return count;
  }

  // ============================================================
  //  评论区屏蔽（仅 mbd.baidu.com 已知结构）
  // ============================================================

  function hideCommentElements() {
    // 只处理已知域名的评论区，避免误伤
    if (!location.hostname.includes('mbd.baidu.com')) return 0;

    let count = 0;

    // 精确选择器（mbd.baidu.com 评论区结构）
    const sels = [
      '#page-comment',
      '[class*="xcp-publish"]',
      '[class*="xcp-list"]',
      '[class*="xcp-item"]',
    ];

    sels.forEach((sel) => {
      try {
        document.querySelectorAll(sel).forEach((el) => {
          if (el.offsetHeight > 0 || el.offsetParent !== null) {
            el.style.setProperty('display', 'none', 'important');
            el.style.setProperty('visibility', 'hidden', 'important');
            el.style.setProperty('height', '0', 'important');
            el.style.setProperty('overflow', 'hidden', 'important');
            count++;
          }
        });
      } catch (e) {}
    });

    if (count > 0 && retryCount < 8) {
      console.log(`[评论区屏蔽] 已隐藏 ${count} 个元素 (${location.hostname})`);
    }

    return count;
  }

  // ============================================================
  //  「正在热议」评论区整卡屏蔽（www.baidu.com 搜索页）
  //  锚点 tpl="rel_opinion_san" 在真实样页全页唯一，不误伤普通结果
  // ============================================================

  const HOT_DISCUSSION_SELECTORS = [
    'div.result-op[tpl="rel_opinion_san"]',
    '[tpl="rel_opinion_san"]',
    '[m-name^="mirror-san/app/rel_opinion_san"]',
    '[mu^="https://events.baidu.com/search/attitude"]',
  ];

  function hideHotDiscussionCards() {
    if (!location.hostname.includes('www.baidu.com')) return 0;
    let count = 0;
    HOT_DISCUSSION_SELECTORS.forEach((sel) => {
      try {
        document.querySelectorAll(sel).forEach((el) => {
          if (el.offsetHeight > 0 || el.offsetParent !== null || el.isConnected) {
            el.style.setProperty('display', 'none', 'important');
            count++;
          }
        });
      } catch (e) {}
    });
    if (count > 0 && retryCount < 8) {
      console.log(`[正在热议屏蔽] 已隐藏 ${count} 张卡片 (${location.hostname})`);
    }
    return count;
  }

  function hasHotDiscussionSignal(node) {
    if (!node || node.nodeType !== Node.ELEMENT_NODE) return false;
    if (node.getAttribute && node.getAttribute('tpl') === 'rel_opinion_san') return true;
    const mn = (node.getAttribute && node.getAttribute('m-name')) || '';
    if (mn.indexOf('rel_opinion_san') !== -1) return true;
    try {
      return !!node.querySelector('[tpl="rel_opinion_san"]');
    } catch (e) {
      return false;
    }
  }

  // ============================================================
  //  MutationObserver
  // ============================================================

  function setupObserver() {
    observer = new MutationObserver((mutations) => {
      let checkDanmu = false;
      let checkComment = false;
      let checkHot = false;

      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType !== Node.ELEMENT_NODE) return;

          if (
            location.hostname.includes('www.baidu.com') &&
            ((node.className || '').toString().includes('danmu') ||
             node.querySelector('[class*="danmu-box"], [class*="danmaku"]'))
          ) {
            checkDanmu = true;
          }

          if (
            location.hostname.includes('mbd.baidu.com') &&
            (node.id === 'page-comment' ||
             (node.className || '').toString().includes('xcp-') ||
             node.querySelector('#page-comment'))
          ) {
            checkComment = true;
          }

          if (
            location.hostname.includes('www.baidu.com') &&
            hasHotDiscussionSignal(node)
          ) {
            checkHot = true;
          }
        });
      });

      if (checkDanmu) hideDanmuElements();
      if (checkComment) hideCommentElements();
      if (checkHot) hideHotDiscussionCards();
    });

    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  // ============================================================
  //  主流程
  // ============================================================

  function startBlocking() {
    hideDanmuElements();
    hideCommentElements();
    hideHotDiscussionCards();

    const timer = setInterval(() => {
      retryCount++;
      hideDanmuElements();
      hideCommentElements();
      hideHotDiscussionCards();
      if (retryCount > CONFIG.maxRetries) clearInterval(timer);
    }, CONFIG.checkInterval);

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', setupObserver);
    } else {
      setupObserver();
    }

    console.log(`[百度弹幕+评论+正在热议屏蔽] 油猴版已启动 ✓ (v1.2.0) 当前: ${location.hostname}`);
  }

  // CSS 预隐藏：油猴环境用 GM_addStyle，取不到则自建 <style>（零 GM 依赖兜底）
  try {
    if (typeof GM_addStyle === 'function') {
      GM_addStyle(BLOCK_CSS);
    } else {
      throw new Error('GM_addStyle unavailable');
    }
  } catch (e) {
    const style = document.createElement('style');
    style.textContent = BLOCK_CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  if (CONFIG.enabled) startBlocking();
  else console.log('[百度屏蔽器] 当前开关=关，未启动屏蔽（油猴菜单可开启）');
})();
