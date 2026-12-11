# userscripts

自己写的油猴脚本，放这儿方便装。

| 脚本 | 干嘛的 | 装 |
|---|---|---|
| `baidu-danmu-blocker.user.js` | 干掉百度搜索页的「弹幕互动」「正在热议」卡片，以及 mbd 资讯页评论区 | [GitHub](baidu-danmu-blocker.user.js) · [Greasy Fork](https://greasyfork.org/zh-CN) |

## baidu-danmu-blocker

百度搜索结果里那块「正在热议」挺烦的——标题、几条网友评论、点赞数、一个"查看更多(8人讨论中)"，占一大块地方，跟搜索结果混在一起。这脚本把整张卡片干掉，连壳都不留。

三个场景都管：

- 搜索页右侧的「弹幕互动」模块
- 搜索结果里那张「正在热议」卡片
- 资讯页（`mbd.baidu.com`）底部的评论区

### 怎么实现的

「正在热议」那张卡片根节点带 `tpl="rel_opinion_san"`，全页就这一个，按属性定位整块隐藏。没用 `comment-wrapper_3lu2X` 这类带哈希的 class——百度一改版这些名字就变，属性稳定得多。另外配了两条辅助锚点（`m-name` / `mu`）和 MutationObserver，搜索结果异步加载出来也能拦住。

纯 DOM + CSS 隐藏，不发请求、不碰登录态。开关状态存在油猴的 GM 存储里。

### 装

浏览器先有油猴（[Tampermonkey](https://www.tampermonkey.net/) 或 Violentmonkey 都行），然后上面两个链接随便点一个：

- Greasy Fork → 点"安装此脚本"
- GitHub → 点 Raw，油猴自己认 `.user.js` 会弹安装框

Raw 点了没反应就手动：复制全文 → 油猴面板新建脚本 → 清空粘贴 → Ctrl+S。

### 不生效先看这个

新版 Chrome/Edge 经常把油猴的"允许使用者指令码"关掉，脚本被拦了都不知道。去 `chrome://extensions`（Edge 是 `edge://extensions`）找到 Tampermonkey，开发者模式和允许使用者指令码都打开，刷新页面。

还不行就 F12 看 Console 有没有红字，或者油猴面板里确认脚本是启用的。

### 验证

随便搜个词，看看「正在热议」那张卡片还出不出现。不是每个词都有这张卡，搜的词本来没有属正常。

### 开关和卸载

油猴菜单里有「屏蔽开关：开/关」，点了会刷新页面。或者直接去面板禁用/删除脚本。

### 更新

版本号在脚本头部 `@version`。改了代码记得把版本号往上加，不然装了的人收不到更新。

版本 1.2.0。MIT，随便用。
