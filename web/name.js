// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 产品名和署名只写在这里，美术包里的署名也从这里取（改了以后要重新 build）。房间和宠物的名字由每个用户自己起。
const PRODUCT = { zh: '拾间', en: 'Nidoni', // 英文名只写在这里，界面、照片角标、小样标题、安装说明和安装包文件名都从这里取
  by: 'WonderAgent.tw', link: 'https://wonderagent.tw', home: 'https://github.com/fmrib00/nidoni-for-muse-space', zip: 'nidoni.zip', news: 'news.json', // home 是源码仓库；最新安装包固定在 home/releases/latest/download/zip，说明文件里的 {{HOME}} 和 {{ZIP}} 从这里来。news 是同一处的新版本说明，每次发布和安装包一起放上去，内容在 install/news.json
  version: '0.17.1',
  fresh: { say: '窗外能换成真天气了，菜单最上面点一下就行。', at: 'desk' }, // 更新完第一次打开，宠物说的一句新东西，走去哪里：door、shelf、desk、wall。每次发布改这里，译文放 lang
  owner: '美好製造有限公司（WonderAgent）', maker: 'Andy', makerLink: 'https://x.com/fmrib00', year: 2026,
  shop: 'https://redeem.wonderagent.tw', // 兑换服务器的网址只写在这里：build 把它填进 privileged.ts 和 install.py，只有兑换会用到
  store: 'https://shop.wonderagent.tw', // 免费商店的网页。菜单里只放链接，用户自己点开；房间不连它
  wish: 'https://wish.wonderagent.tw', // 许愿池寄信的网址，只有用户按“送出”才会连。许愿信箱上线以前不要发布新版
  reading: false, // 有朗读包时用 true，取朗读的程序才会放进来
  letter: true, // 早上一封信。false 时界面里不出现
  selling: false }; // 兑换的入口放在哪里。false 时只在“关于”里
