# 油猴脚本集合（userscripts）

自用浏览器用户脚本（用户脚本 / userscript），托管源码与备用安装入口。

## 脚本清单

| 脚本 | 功能 | 适用网站 | 安装 |
|------|------|----------|------|
| [baidu-danmu-blocker.user.js](baidu-danmu-blocker.user.js) | 屏蔽百度搜索页「弹幕互动」+「正在热议」评论卡片 + 资讯页评论区 | `www.baidu.com`、`mbd.baidu.com` | 见下方 |

## 百度弹幕互动屏蔽器

屏蔽百度搜索结果页的「弹幕互动」模块和「正在热议」评论卡片，以及百度资讯页（mbd.baidu.com）底部评论区，让搜索结果保持干净。

- 整卡隐藏「正在热议」，不留空白
- 纯本地 DOM/CSS 隐藏，不发送任何网络请求，不碰登录态
- 用卡片结构属性（`tpl="rel_opinion_san"`）精确定位，不误伤正常搜索结果
- 开关：油猴菜单「屏蔽开关：开/关」，或直接在油猴面板禁用脚本

### 安装

- **推荐**：在 Greasy Fork 搜索脚本名「百度弹幕互动屏蔽器」，进入脚本页点「安装此脚本」
- **备用**：打开本仓库 [baidu-danmu-blocker.user.js](baidu-danmu-blocker.user.js) 的 Raw 按钮，油猴会弹出安装确认

安装前需先装浏览器扩展 [Tampermonkey](https://www.tampermonkey.net/) 或 Violentmonkey。

### 更新

脚本版本在文件头部 `@version` 声明。更新时列出变更、递增版本号、提交推送即可。

## 许可

MIT License，详见 [LICENSE](LICENSE)。
