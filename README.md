# userscripts

自己用的油猴脚本，顺手放这儿。

| 脚本 | 干嘛的 | 装 |
|---|---|---|
| `baidu-danmu-blocker.user.js` | 干掉百度搜索页的「弹幕互动」和「正在热议」卡片，以及 mbd 资讯页评论区 | [GitHub](baidu-danmu-blocker.user.js) · [Greasy Fork](https://greasyfork.org/zh-CN) |

## baidu-danmu-blocker

百度现在搜索结果里塞了个「正在热议」，一整块评论卡片占地方。这脚本把它整块干掉，连标题带评论带"查看更多"一起消失，不留空壳。

原理很简单：那张卡片根节点带 `tpl="rel_opinion_san"`，全页就一个，按这个属性隐藏。没用那些带哈希的 class 名，百度改版时不至于一改就废。纯 DOM/CSS 操作，不发请求、不碰登录态。

### 装

先装油猴，然后上面表格里两个链接随便点一个。Greasy Fork 那个点"安装此脚本"，GitHub 那个点 Raw——油猴自己会认 `.user.js`。

Raw 点了没弹窗？手动来：复制脚本全文 → 油猴面板 → 新建脚本 → 清空粘贴 → Ctrl+S。

### 不生效

新版 Chrome/Edge 经常把油猴的"允许使用者指令码"关掉。去 `chrome://extensions`（Edge 是 `edge://extensions`）翻到 Tampermonkey，开发者模式和允许使用者指令码都打开，刷新页面。还不行就 F12 看 Console 有没有红字。

### 开关

油猴菜单里有「屏蔽开关」，或者直接在面板里禁用。

版本 1.2.0。MIT，随便用。
