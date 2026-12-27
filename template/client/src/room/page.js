// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ 。授权见 LICENSES.md，请勿删改。
// The room's page. It talks only to this space's own actions (api.…) and to no other address. All sounds are in sounds.js.
// 房间的页面。只和这个空间自己的动作说话，不连别的网址。声音全在 sounds.js 里。
import * as THREE_NS from "./three.min.js";
import { KITS, PIECES } from "./art.js";
import { CAT_SOUND, DOG_SOUND } from "./sounds.js";
import { BOOKS, TALES } from "./books.js";
export { css } from "./style.js";
const NS = /** @type {any} */ (THREE_NS), THREE = NS.Scene ? NS : NS.default && NS.default.Scene ? NS.default : globalThis.THREE;
export const html = "<div id=\"load\"><p><svg viewBox=\"0 0 240 200\" width=\"200\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M120 14 20 62v84l100 42 100-42V62ZM120 14v86M20 146l100-46 100 46\"/><circle cx=\"168\" cy=\"82\" r=\"20\"/><path d=\"M52 84l34-16v30l-34 16ZM98 150q0-16 14-18l3-9 8 7h8l8-7 3 9q14 2 14 18-29 14-58 0Z\"/></svg><br><span>正在布置房间…</span></p></div>\n<div id=\"stuck\" role=\"alert\" hidden><p>画面停住了，东西都还在。</p><button class=\"act big\">重新打开房间</button></div>\n<input id=\"infile\" type=\"file\" multiple hidden><input id=\"paperfile\" type=\"file\" accept=\"image/*\" hidden><input id=\"onefile\" type=\"file\" accept=\"image/*\" hidden>\n<canvas id=\"c\" aria-label=\"一间立体的小房间\"></canvas>\n<div id=\"tags\"></div><div id=\"say\" role=\"status\" hidden></div>\n<button id=\"open\" aria-label=\"打开菜单\" aria-expanded=\"false\" aria-controls=\"menu\"><svg viewBox=\"0 0 24 24\" width=\"26\" height=\"26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 11.2 12 4.5l8 6.7V19a1.3 1.3 0 0 1-1.3 1.3H5.3A1.3 1.3 0 0 1 4 19Z\"/><path d=\"M9.6 20.2v-5.4h4.8v5.4\"/></svg></button>\n<section id=\"menu\" aria-label=\"菜单\" hidden><header><div><h1 id=\"title\"></h1><p id=\"sub\"></p></div><button id=\"deco\"><svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" aria-hidden=\"true\"><path d=\"M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3\"/><path d=\"M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3ZM6 18v2M18 18v2\"/></svg>布置</button></header>\n<form id=\"drop\"><input id=\"text\" aria-label=\"丢进来的东西\" placeholder=\"想到什么，丢进来\" autocomplete=\"off\" maxlength=\"2000\"><input id=\"file\" type=\"file\" accept=\"image/*\" multiple hidden><button type=\"button\" id=\"photo\" aria-label=\"选照片\"><svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" aria-hidden=\"true\"><path d=\"M4 8h3l1.6-2.5h6.8L17 8h3v11H4Z\"/><circle cx=\"12\" cy=\"13.2\" r=\"3.3\"/></svg></button><button id=\"go\">丢进来</button></form>\n<div id=\"places\" role=\"group\" aria-label=\"去看看\"></div>\n<div id=\"looks\" role=\"group\" aria-label=\"看房间\"><button id=\"skin\" aria-expanded=\"false\" aria-controls=\"styles\"></button><button id=\"light\"></button><button id=\"whole\"><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" aria-hidden=\"true\"><path d=\"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5\"/></svg>看全屋</button></div>\n<div id=\"styles\" role=\"group\" aria-label=\"选择风格\" hidden></div>\n<div id=\"sounds\" role=\"group\" aria-label=\"声音\"><button id=\"music\" role=\"switch\" aria-checked=\"true\">音乐<i></i></button><button id=\"fx\" role=\"switch\" aria-checked=\"true\">宠物声<i></i></button><button id=\"snap\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" aria-hidden=\"true\"><path d=\"M4 8h3l1.6-2.5h6.8L17 8h3v11H4Z\"/><circle cx=\"12\" cy=\"13.2\" r=\"3.3\"/></svg>拍照</button></div>\n<div id=\"langs\" role=\"group\" aria-label=\"语言\"><button data-k=\"hans\" lang=\"zh-Hans\">简体</button><button data-k=\"hant\" lang=\"zh-Hant-TW\">繁體</button><button data-k=\"en\" lang=\"en\">English</button></div></section>\n<section id=\"panel\" hidden></section>\n<div id=\"tray\" hidden></div><div id=\"tool\" hidden></div>\n<div id=\"hello\" hidden></div>";
const ROOM = (() => {
// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 产品名和署名只写在这里，美术包里的署名也从这里取（改了以后要重新 build）。房间和宠物的名字由每个用户自己起。
const PRODUCT = { zh: '拾间', en: 'Nidoni', // 英文名只写在这里，界面、照片角标、小样标题、安装说明和安装包文件名都从这里取
  by: 'WonderAgent.tw', link: 'https://wonderagent.tw', home: 'https://github.com/fmrib00/nidoni-for-muse-space', zip: 'nidoni.zip', news: 'news.json', // home 是源码仓库；最新安装包固定在 home/releases/latest/download/zip，说明文件里的 {{HOME}} 和 {{ZIP}} 从这里来。news 是同一处的新版本说明，每次发布和安装包一起放上去，内容在 install/news.json
  version: '0.16.7',
  fresh: { say: '照片墙现在最多挂 6 张，老照片我收在存储柜的图片里，一张都没丢。', at: 'wall' }, // 更新完第一次打开，宠物说的一句新东西，走去哪里：door、shelf、desk、wall。每次发布改这里，译文放 lang
  owner: '美好製造有限公司（WonderAgent）', maker: 'Andy', makerLink: 'https://x.com/fmrib00', year: 2026,
  shop: 'https://redeem.wonderagent.tw', // 兑换服务器的网址只写在这里：build 把它填进 privileged.ts 和 install.py，只有兑换会用到
  letter: true, // 早上一封信。false 时界面里不出现
  selling: false }; // 兑换的入口放在哪里。false 时只在“关于”里

// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 界面的三种语言。左边是简体原句，右边依次是台湾繁体和英文。用户自己写的东西从不翻译。
// {0} 是填进去的词；{0|one|# many} 按数量选单数或复数，# 是数字本身。每一句都要有两种译文，build 会检查。
const WORDS = {
  // page.html
  "正在布置房间…": ["正在布置房間…", "Getting the room ready…"],
  "一间立体的小房间": ["一間立體的小房間", "A little room in 3D"],
  "打开菜单": ["開啟選單", "Open the menu"],
  "菜单": ["選單", "Menu"],
  "布置": ["布置", "Arrange"],
  "丢进来的东西": ["丟進來的東西", "Something to drop in"],
  "想到什么，丢进来": ["想到什麼，丟進來", "Drop in a thought or a link"],
  "选照片": ["選照片", "Choose photos"],
  "丢进来": ["丟進來", "Drop in"],
  "去看看": ["去看看", "Go and look"],
  "看房间": ["看房間", "View"],
  "看全屋": ["看全屋", "Full view"],
  "选择风格": ["選擇風格", "Choose a style"],
  "声音": ["聲音", "Sound"],
  "音乐": ["音樂", "Music"],
  "宠物声": ["寵物聲", "Pet"],
  "语言": ["語言", "Language"],
  // names
  "小房间": ["小房間", "My Little Room"],
  "管家": ["管家", "Butler"],
  "拾间": ["拾間", "Little Room"],
  "这套风格打不开。": ["這套風格打不開。", "This style will not open."],
  "原来那套风格的文件不见了，先换成自带的。": ["原來那套風格的檔案不見了，先換成內建的。", "The file of your style is missing, so I put back a built-in one."],
  "到白天": ["到白天", "Day"],
  "到夜晚": ["到夜晚", "Night"],
  "关于": ["關於", "About"],
  "风格": ["風格", "Style"],
  "换风格，现在是{0}": ["換風格，現在是{0}", "Change style, now {0}"],
  "{0} 件没办": ["{0} 件沒辦", "{0} still to do"],
  "江南书房": ["江南書房", "Jiangnan Study"],
  "奶油公寓": ["奶油公寓", "Butter Flat"],
  "太空小舱": ["太空小艙", "Space Pod"],
  "博古架": ["博古架", "Bookshelf"],
  "书案": ["書案", "Desk"],
  "挂画": ["掛畫", "Pictures"],
  "花笺墙": ["花箋牆", "Notes"],
  "待办漆盒": ["待辦漆盒", "To-do box"],
  "罗汉榻": ["羅漢榻", "Daybed"],
  "书架": ["書架", "Bookshelf"],
  "书桌": ["書桌", "Desk"],
  "照片墙": ["照片牆", "Photos"],
  "便签墙": ["便條牆", "Notes"],
  "待办盒": ["待辦盒", "To-do box"],
  "沙发": ["沙發", "Sofa"],
  "资料舱": ["資料艙", "Library"],
  "控制台": ["控制台", "Console"],
  "影像墙": ["影像牆", "Screens"],
  "留言板": ["留言板", "Messages"],
  "待办舱": ["待辦艙", "To-do bay"],
  "休息舱": ["休息艙", "Rest bay"],
  "桌子": ["桌子", "Desk"],
  "落地灯": ["立燈", "Floor lamp"],
  "盆栽": ["盆栽", "Plant"],
  "地毯": ["地毯", "Rug"],
  "小桌": ["小桌", "Side table"],
  "墙上搁板": ["牆上層板", "Wall shelf"],
  "宠物的玩具": ["寵物的玩具", "Pet toys"],
  "月亮灯": ["月亮燈", "Moon lamp"],
  "小蜡烛": ["小蠟燭", "Candle"],
  "仙人掌": ["仙人掌", "Cactus"],
  "地球仪": ["地球儀", "Globe"],
  "瓷兔子": ["瓷兔子", "China rabbit"],
  "一瓶郁金香": ["一瓶鬱金香", "Vase of tulips"],
  "小鱼缸": ["小魚缸", "Fish bowl"],
  "老收音机": ["老收音機", "Old radio"],
  "一叠旧书": ["一疊舊書", "Pile of old books"],
  "落地坐垫": ["坐墊", "Floor cushion"],
  "小木马": ["小木馬", "Rocking horse"],
  "小挂钟": ["小掛鐘", "Wall clock"],
  "小灯笼": ["小燈籠", "Lantern"],
  "猫耳小花盆": ["貓耳小花盆", "Cat-ear flowerpot"],
  "垂耳小花盆": ["垂耳小花盆", "Floppy-ear flowerpot"],
  "小围巾": ["小圍巾", "Little scarf"],
  "猫耳扶手椅": ["貓耳扶手椅", "Cat-ear armchair"],
  "垂耳扶手椅": ["垂耳扶手椅", "Floppy-ear armchair"],
  "任选一本新书": ["任選一本新書", "A new book of your choice"],
  "限定皮肤“树上猫窝”": ["限定造型「樹上貓窩」", "The Treetop Nest, an earned style"],
  "限定皮肤“树上小窝”": ["限定造型「樹上小窩」", "The Treetop Nest, an earned style"],
  "初见": ["初見", "Just met"],
  "认识了": ["認識了", "Acquainted"],
  "熟悉": ["熟悉", "Friends"],
  "亲近": ["親近", "Close"],
  "默契": ["默契", "In tune"],
  "一家人": ["一家人", "Family"],
  // panels
  "拿掉了一件。": ["拿掉了一件。", "Taken out."],
  "放回来": ["放回來", "Put it back"],
  "唐诗": ["唐詩", "Tang Poems"],
  "宋词": ["宋詞", "Song Lyrics"],
  "论语": ["論語", "Analects"],
  "英语单词": ["英文單字", "Words"],
  "伊索寓言": ["伊索寓言", "Aesop"],
  "十四行诗": ["十四行詩", "Sonnets"],
  "收藏": ["收藏", "Favourites"],
  "还没有收藏。读到喜欢的，点卡片上的心。": ["還沒有收藏。讀到喜歡的，點卡片上的心。", "No favourites yet. When you like a page, tap the heart."],
  "上一则": ["上一則", "Previous page"],
  "下一则": ["下一則", "Next page"],
  "今天这一则": ["今天這一則", "Today’s page"],
  "第 {0} 则": ["第 {0} 則", "Page {0}"],
  "{0}说": ["{0}說", "{0} says"],
  "♥ 已收藏": ["♥ 已收藏", "♥ Saved"],
  "♡ 收藏": ["♡ 收藏", "♡ Save"],
  "在想…": ["在想…", "Thinking…"],
  "讲一讲": ["講一講", "Explain"],
  "今天读过了": ["今天讀過了", "Read today"],
  "读完了": ["讀完了", "Finished"],
  "回到今天": ["回到今天", "Back to today"],
  "{0} / {1}，左右滑动翻页": ["{0} / {1}，左右滑動翻頁", "{0} / {1}, swipe to turn the page"],
  "已经过了": ["已經過了", "Overdue"],
  "今天": ["今天", "Today"],
  "接下来": ["接下來", "Coming up"],
  "没写日子": ["沒寫日子", "No date"],
  "要办的事": ["要辦的事", "Something to do"],
  "要办的事，比如 跟小林吃饭": ["要辦的事，例如 跟小林吃飯", "To do, e.g. dinner with Sam"],
  "日期": ["日期", "Date"],
  "时间": ["時間", "Time"],
  "放进盒子": ["放進盒子", "Put in the box"],
  "办完了": ["辦完了", "Done"],
  "{0}在办…": ["{0}在辦…", "{0} is on it…"],
  "交给{0}": ["交給{0}", "Give to {0}"],
  "拿掉": ["拿掉", "Take out"],
  "盒子是空的。": ["盒子是空的。", "The box is empty."],
  "办完的": ["辦完的", "Done"],
  "还没办完": ["還沒辦完", "Not done yet"],
  "写一张便签": ["寫一張便條", "Write a note"],
  "今天的一句话": ["今天的一句話", "A line for today"],
  "贴上去": ["貼上去", "Stick it up"],
  "改放待办": ["改放待辦", "Move to to-dos"],
  "还没有便签。": ["還沒有便條。", "No notes yet."],
  "挂照片": ["掛照片", "Hang photos"],
  "照片": ["照片", "Photo"],
  "窗外换回来": ["窗外換回來", "Take off the window"],
  "放到窗外": ["放到窗外", "Show in the window"],
  "墙还空着。": ["牆還空著。", "The wall is still empty."],
  "亲密度": ["親密度", "Affection"],
  "今天已加 1": ["今天已加 1", "+1 today"],
  "再加 {0} 分，送你{1}{2}。": ["再加 {0} 分，送你{1}{2}。", "{0} more to earn: {1}{2}."],
  "礼物都到齐了。": ["禮物都到齊了。", "You have every present."],
  "连续打卡 {0} 天。": ["連續打卡 {0} 天。", "{0|One day|# days in a row}."],
  "打开礼物：{0}": ["打開禮物：{0}", "Open your present: {0}"],
  "摸摸头": ["摸摸頭", "Pat"],
  "再摸摸": ["再摸摸", "Pat again"],
  "喂食": ["餵食", "Feed"],
  "吃饱了": ["吃飽了", "Full"],
  "玩毛线球": ["玩毛線球", "Play with yarn"],
  "玩网球": ["玩網球", "Play ball"],
  "接到了！": ["接到了！", "Caught it!"],
  "再玩一次": ["再玩一次", "Play again"],
  "收起": ["收起", "Less"],
  "礼物、办好的事和设置": ["禮物、辦好的事和設定", "Presents, jobs done, settings"],
  "礼物": ["禮物", "Presents"],
  "已领": ["已領", "Yours"],
  "这是我们俩养出来的窝。以后在“换风格”里随时可以回来。": ["這是我們倆養出來的窩。以後在「換風格」裡隨時可以回來。", "We grew this nest together. You can always come back to it under Style."],
  "树上猫窝": ["樹上貓窩", "Treetop Nest"],
  "树上小窝": ["樹上小窩", "Treetop Nest"],
  "原木书架": ["原木書架", "Log bookshelf"],
  "编织小窝": ["編織小窩", "Woven bed"],
  "猫爬书架": ["貓爬書架", "Climbing shelf"],
  "树桩书桌": ["樹樁書桌", "Slab desk"],
  "树皮便签墙": ["樹皮便條牆", "Bark noteboard"],
  "橡果盒": ["橡果盒", "Acorn box"],
  "编织猫窝": ["編織貓窩", "Woven nest"],
  "可以领了": ["可以領了", "Ready"],
  "还差 {0}": ["還差 {0}", "{0} to go"],
  "储物间里的{0}": ["儲藏室裡的{0}", "{0}, in the storeroom"],
  "{0}办好的事": ["{0}辦好的事", "What {0} has done"],
  "还没有。把一件待办交给它试试。": ["還沒有。把一件待辦交給它試試。", "Nothing yet. Try giving it a to-do."],
  "设置": ["設定", "Settings"],
  "新东西让 Muse 再看一眼，会用一点额度": ["新東西讓 Muse 再看一眼，會用一點額度", "Let Muse take a second look at new things (uses a little of your quota)"],
  "换一只宠物": ["換一隻寵物", "Change pet"],
  "兑换码": ["兌換碼", "Code"],
  "兑换码 SJ-XXXX-XXXX-XXXX": ["兌換碼 SJ-XXXX-XXXX-XXXX", "Code SJ-XXXX-XXXX-XXXX"],
  "兑换": ["兌換", "Redeem"],
  "备份和还原": ["備份和還原", "Back up and restore"],
  "清空小样，重新开始": ["清空試玩版，重新開始", "Clear this sample and start again"],
  "关于拾间和版权": ["關於拾間和版權", "About and copyright"],
  "免费安装，核心开源。房间的基本程序用 Apache 2.0 授权，名称和标志不在授权里；读取扩展包和验证签名的部分，还有全部美术不开源，可以免费用，不能修改后转发，也不能拿去卖。请保留这一页的版权信息。": ["免費安裝，核心開源。房間的基本程式採用 Apache 2.0 授權，名稱和標誌不在授權範圍內；讀取擴充包和驗證簽名的部分，還有全部美術不開源，可以免費使用，不能修改後轉發，也不能拿去賣。請保留這一頁的版權資訊。", "Free to install, open-source core. The room’s basic program is under the Apache 2.0 licence, which does not cover our names and logos. The parts that read extension packs and check their signatures, and all the art, are not open source: you may use them for free, but not pass on changed copies or sell them. Please keep the copyright notice on this page."],
  "房间编号": ["房間編號", "Room number"],
  "复制": ["複製", "Copy"],
  "编号是随机的，不含你的资料。买过的东西跟着它走，找客服时会用到。": ["編號是隨機的，不含你的資料。買過的東西跟著它走，找客服時會用到。", "The number is random and says nothing about you. What you buy belongs to it, and support may ask for it."],
  "猫的声音：Kerzoven，CC0；狗的声音：Brandon Morris，CC0。立体画面：three.js，MIT。诗文整理自 chinese-poetry，MIT。标题用字：霞鹜文楷等，OFL。由 Muse 驱动，非官方，与 Meta 无关。": ["貓的聲音：Kerzoven，CC0；狗的聲音：Brandon Morris，CC0。立體畫面：three.js，MIT。詩文整理自 chinese-poetry，MIT。標題用字：霞鶩文楷等，OFL。由 Muse 驅動，非官方，與 Meta 無關。", "Cat sounds: Kerzoven, CC0. Dog sounds: Brandon Morris, CC0. 3D: three.js, MIT. Chinese texts from chinese-poetry, MIT; English texts from Project Gutenberg. Lettering: LXGW WenKai and others, OFL. Runs on Muse; unofficial, not connected with Meta."],
  "关上": ["關上", "Close"],
  // photo of the room
  "拍照": ["拍照", "Photo"],
  "给房间拍照": ["給房間拍照", "Photograph the room"],
  "正在拍…": ["正在拍…", "Taking the picture…"],
  "房间的照片": ["房間的照片", "A photo of the room"],
  "竖版": ["直版", "Portrait"],
  "方形": ["方形", "Square"],
  "分享": ["分享", "Share"],
  "相框默认是空的，勾选的照片才会出现。便签上的字不会拍进去。": ["相框預設是空的，勾選的照片才會出現。便條上的字不會拍進去。", "The frames stay empty unless you tick a photo. Words on your notes are never in the picture."],
  "要出现的照片": ["要出現的照片", "Photos to show"],
  "没拍成，再试一次。": ["沒拍成，再試一次。", "That did not work. Please try again."],
  "和{0}住在这里": ["和{0}住在這裡", "Home, with {0}"],
  // backup, shop
  "跟你的 Muse 说这一句。它会把名字、亲密度、布置、便签、待办和照片存成一个文件交给你：": ["跟你的 Muse 說這一句。它會把名字、親密度、布置、便條、待辦和照片存成一個檔案交給你：", "Tell your Muse this. It puts the names, affection, layout, notes, to-dos and photos into one file and gives it to you:"],
  "备份我的房间": ["備份我的房間", "Back up my room"],
  "想换回来的时候，把文件给它，说：": ["想換回來的時候，把檔案給它，說：", "To go back, give it the file and say:"],
  "用这个文件还原我的房间": ["用這個檔案還原我的房間", "Restore my room from this file"],
  "正在取…": ["正在取…", "Fetching…"],
  "兑换服务器没有回应。过一会儿用同一个码再试，不会多扣。": ["兌換伺服器沒有回應。過一會兒用同一個碼再試，不會多扣。", "The redeem server did not answer. Try the same code again in a while; it is never used twice."],
  "码在哪间房用，东西就留在哪间房。": ["碼在哪間房用，東西就留在哪間房。", "A code belongs to the room it is first used in."],
  "一般几秒钟就好。": ["一般幾秒鐘就好。", "This usually takes a few seconds."],
  "这次有点慢，正在再试一次。": ["這次有點慢，正在再試一次。", "This is taking a while. Trying once more."],
  "这个码已经在别的房间用过了。": ["這個碼已經在別的房間用過了。", "This code was already used in another room."],
  "没有这个码，再对一遍。": ["沒有這個碼，再對一遍。", "There is no such code. Please check it."],
  "这个码已经退款，不能用了。": ["這個碼已經退款，不能用了。", "This code was refunded and no longer works."],
  "这个码已经作废，不能用了。": ["這個碼已經作廢，不能用了。", "This code has been cancelled and no longer works."],
  "东西还没有放好，码没有用掉，晚点再试。": ["東西還沒有放好，碼沒有用掉，晚點再試。", "It is not ready yet. Your code is not used up; please try again later."],
  "试得太多次了，一小时后再来。": ["試得太多次了，一小時後再來。", "Too many tries. Come back in an hour."],
  "没有取到，稍后再试。": ["沒有取到，稍後再試。", "It could not be fetched. Try again later."],
  "取回来的东西打不开，没有放进房间。": ["取回來的東西打不開，沒有放進房間。", "What came back will not open, so it was not put in the room."],
  // say
  "坐一会儿吧，东西我看着。点一下就回来。": ["坐一會兒吧，東西我看著。點一下就回來。", "Sit for a while, I’ll mind things. Tap to come back."],
  "灯点上了。": ["燈點上了。", "Lamps are lit."],
  "早。": ["早。", "Good morning."],
  "转一下": ["轉一下", "Turn"],
  "放回原处": ["放回原處", "Put back"],
  "收起照片墙": ["收起照片牆", "Store the photos"],
  "收起来": ["收起來", "Store"],
  "摆好了，真像你的房间。": ["擺好了，真像你的房間。", "All set. It looks like your room."],
  "墙的颜色": ["牆的顏色", "Wall colour"],
  "墙色 {0}": ["牆色 {0}", "Wall colour {0}"],
  "原来的墙色": ["原來的牆色", "Original wall colour"],
  "全部还原": ["全部還原", "Reset all"],
  "摆好了": ["擺好了", "All set"],
  "都能拖，也都能收起来：点一下，再点“收起来”。": ["都能拖，也都能收起來：點一下，再點「收起來」。", "Everything can be dragged or stored: tap it, then tap “Store”."],
  "摆得够满了，先收起来几件吧。": ["擺得夠滿了，先收起來幾件吧。", "It is quite full. Store a few things first."],
  "桌子收起来了，待办还在，点菜单里的待办就能看到。": ["桌子收起來了，待辦還在，點選單裡的待辦就能看到。", "The desk is stored. Your to-dos are still in the menu."],
  "书架收起来了，书还在，点菜单照样能读。": ["書架收起來了，書還在，點選單照樣能讀。", "The bookshelf is stored. Your books are still in the menu."],
  "照片都收好了，一张没少，点菜单照样能看。": ["照片都收好了，一張沒少，點選單照樣能看。", "All your photos are safe. You can still see them from the menu."],
  "便签都收好了，一张没少，点菜单照样能看。": ["便條都收好了，一張沒少，點選單照樣能看。", "All your notes are safe. You can still read them from the menu."],
  "收进储物间了，点下面的储物间就能拿回来。": ["收進儲藏室了，點下面的儲藏室就能拿回來。", "It is in the storeroom below; tap it there to bring it back."],
  "储物间": ["儲藏室", "Storeroom"],
  "添一件": ["添一件", "Add"],
  "再点一次，全部还原": ["再點一次，全部還原", "Tap again to reset all"],
  "搬进来了": ["搬進來了", "You’ve moved in"],
  "改名字": ["改名字", "Rename"],
  "给它们起个名字吧，以后也能改。": ["幫它們取個名字吧，以後也能改。", "Give them names. You can change them later."],
  "这间房叫什么": ["這間房叫什麼", "What is this room called?"],
  "它叫什么": ["它叫什麼", "What is your pet called?"],
  "谁来当你的管家？": ["誰來當你的管家？", "Who will be your butler?"],
  "选宠物": ["選寵物", "Choose a pet"],
  "小猫": ["小貓", "Kitten"],
  "小狗": ["小狗", "Puppy"],
  "原来那只宠物的文件不见了，先由小猫看家。": ["原來那隻寵物的檔案不見了，先由小貓看家。", "The files of your pet are missing. The kitten is standing in for now."],
  "这只宠物打不开。": ["這隻寵物打不開。", "This pet cannot be opened."],
  "起个名字": ["起個名字", "Names"],
  "重新选": ["重新選", "Choose again"],
  "名字和亲密度都留着。": ["名字和親密度都留著。", "The name and the affection stay."],
  "好，以后我就叫{0}。": ["好，以後我就叫{0}。", "From now on I am {0}."],
  "比如 小满的房间": ["例如 小滿的房間", "e.g. Robin’s Room"],
  "比如 {0}": ["例如 {0}", "e.g. {0}"],
  "橘子": ["橘子", "Marmalade"],
  "麦芽": ["麥芽", "Biscuit"],
  "开门": ["開門", "Open the door"],
  "好了": ["好了", "Done"],
  "我是{0}。东西丢给我就好，记得每天摸摸我。": ["我是{0}。東西丟給我就好，記得每天摸摸我。", "I’m {0}. Toss me anything, and pat me every day."],
  "刚才没有存上，再试一次。": ["剛才沒有存上，再試一次。", "That was not saved. Please try again."],
  "呼噜呼噜……": ["呼嚕呼嚕……", "Purr, purr…"],
  "汪汪！": ["汪汪！", "Woof, woof!"],
  "踩一踩，踩一踩……呼噜呼噜。": ["踩一踩，踩一踩……呼嚕呼嚕。", "Knead, knead… purr, purr."],
  "汪汪！谁在后面？是我的尾巴！": ["汪汪！誰在後面？是我的尾巴！", "Woof, woof! Who’s that behind me? Oh, my tail!"],
  "尾巴停不下来了。": ["尾巴停不下來了。", "My tail won’t stop."],
  "耳朵后面也要。": ["耳朵後面也要。", "Behind the ears too, please."],
  "再往左边一点。": ["再往左邊一點。", "A bit more to the left."],
  "嗯，就是这里。": ["嗯，就是這裡。", "Mm, right there."],
  "你手好暖。": ["你手好暖。", "Your hand is warm."],
  "今天也辛苦了。": ["今天也辛苦了。", "You did well today."],
  "今天已经吃饱了。": ["今天已經吃飽了。", "I’m full for today."],
  "好吃。": ["好吃。", "Yum."],
  "抓到了！": ["抓到了！", "Got it!"],
  "{0}送给你，已经放在地上了。按住它就能挪地方。": ["{0}送給你，已經放在地上了。按住它就能挪地方。", "{0} for you! It is on the floor. Press and hold it to move it."],
  "{0}我戴上了，好看吗？": ["{0}我戴上了，好看嗎？", "{0} on. Does it suit me?"],
  "我叼了一件东西来，在盒子里，你打开看看。": ["我叼了一件東西來，在盒子裡，你打開看看。", "I brought you something. It’s in the box, have a look."],
  "今天打卡了，连续 {0} 天。": ["今天打卡了，連續 {0} 天。", "Checked in: {0|One day|# days in a row}."],
  "我先收着。{0}在储物间里，点菜单里的“{0}”就能看到。": ["我先收著。{0}在儲藏室裡，點選單裡的「{0}」就能看到。", "I’ll keep it. {0} is in the storeroom; find it in the menu."],
  "挂到{0}上了。": ["掛到{0}上了。", "Hung up: {0}."],
  "放进{0}了，{1}。": ["放進{0}了，{1}。", "In the {0}: {1}."],
  "放进{0}了。还没有日子。": ["放進{0}了。還沒有日子。", "In the {0}. No date yet."],
  "贴到{0}上了。": ["貼到{0}上了。", "Stuck up: {0}."],
  "贴到{0}上了，我去看看里面写什么。": ["貼到{0}上了，我去看看裡面寫什麼。", "Stuck up: {0}. I’ll go and see what it says."],
  "我又看了一眼，{0}": ["我又看了一眼，{0}", "I took another look. {0}"],
  "换好了，你的东西一样没少。": ["換好了，你的東西一樣沒少。", "Changed. All your things are still here."],
  "先写点什么，或者贴一个网址。": ["先寫點什麼，或者貼一個網址。", "Write something first, or paste a link."],
  "这张照片打不开，换一张试试。": ["這張照片打不開，換一張試試。", "This photo will not open. Try another one."],
  "这个码好像抄错了，再对一遍。": ["這個碼好像抄錯了，再對一遍。", "This code looks mistyped. Please check it."],
  "窗外换成你的风景了。": ["窗外換成你的風景了。", "Your view is in the window now."],
  "窗外换回来了。": ["窗外換回來了。", "The old view is back."],
  "复制好了": ["複製好了", "Copied"],
  "已选中，请长按复制": ["已選取，請長按複製", "Selected; press and hold to copy"],
  "读完了。我也听到了。": ["讀完了。我也聽到了。", "Finished. I was listening too."],
  "好，这件办完了。": ["好，這件辦完了。", "Good, that one is done."],
  "交给我。": ["交給我。", "Leave it to me."],
  "回来啦。今天盒子里有 {0} 件事。": ["回來啦。今天盒子裡有 {0} 件事。", "Welcome back. {0|1 thing|# things} in the box today."],
  "回来啦。": ["回來啦。", "Welcome back."],
  "回来啦。今天还没摸我呢。": ["回來啦。今天還沒摸我呢。", "Welcome back. You haven’t patted me yet today."],
  // kitload, api
  "这个包没有我们的签名，打不开。": ["這個包沒有我們的簽名，打不開。", "This pack does not carry our signature, so it stays shut."],
  "这个美术包的格式比房间新，先更新房间。": ["這個美術包的格式比房間新，先更新房間。", "This pack is newer than the room. Update the room first."],
  "这个美术包还没有解锁。": ["這個美術包還沒有解鎖。", "This pack is still locked."],
  "美术包太大了。": ["美術包太大了。", "This pack is too large."],
  "这本书打不开。": ["這本書打不開。", "This book will not open."],
  "这是演示。装进 Muse 后，它会真的去查资料、列好要带的东西或拟好要发的话，写在这里等你点头。": ["這是示範。裝進 Muse 後，它會真的去查資料、列好要帶的東西或擬好要發的話，寫在這裡等你點頭。", "This is a sample. In Muse it really looks things up, lists what to bring or drafts a message, and leaves it here for your nod."],
  "这是演示。装进 Muse 后，管家会在这里用几句话讲给你听。": ["這是示範。裝進 Muse 後，管家會在這裡用幾句話講給你聽。", "This is a sample. In Muse the butler explains the page here in a few lines."],
  "浏览器小样，东西只存在这台设备上，还没接上 Muse。": ["瀏覽器試玩版，東西只存在這台裝置上，還沒接上 Muse。", "Browser sample: things stay on this device, Muse is not connected."],
  "傍晚的山": ["傍晚的山", "Hills at dusk"],
  "海边": ["海邊", "By the sea"],
  "慢慢来，也会到。": ["慢慢來，也會到。", "Slowly, but you get there."],
  "今天的晚霞值得停一下。": ["今天的晚霞值得停一下。", "Tonight’s sunset was worth stopping for."],
  "跟老同学吃饭": ["跟老同學吃飯", "Dinner with an old friend"],
  "把书还给图书馆": ["把書還給圖書館", "Take the book back to the library"],
  "返回": ["返回", "Back"],
  // 本领
  "本领": ["本領", "Skills"],
  "{0}准备好了，点我看看。": ["{0}準備好了，點我看看。", "{0} is ready. Tap me to see."],
  "还在想，等一下就好。": ["還在想，等一下就好。", "Still thinking. One moment."],
  "这次没做成，过一会儿再试。": ["這次沒做成，過一會兒再試。", "That did not work. Try again in a while."],
  "让我想想。": ["讓我想想。", "Let me think."],
  "看看：{0}": ["看看：{0}", "See: {0}"],
  "待办": ["待辦", "to-dos"],
  "便签": ["便條", "notes"],
  "刚放进来的东西": ["剛放進來的東西", "what you just put in"],
  "可以添待办": ["可以添待辦", "may add to-dos"],
  "可以上网查": ["可以上網查", "may look things up online"],
  "你的日历": ["你的日曆", "your calendar"],
  "点一下": ["點一下", "when you tap"],
  "进房间时": ["進房間時", "when you come in"],
  "放进新东西时": ["放進新東西時", "when you put something in"],
  "每天": ["每天", "every day"],
  "、": ["、", ", "],
  "可以自己来找我": ["可以自己來找我", "It may come to me by itself"],
  "关掉以后，只有你点它才会做。": ["關掉以後，只有你點它才會做。", "When this is off, it only acts when you tap."],
  "什么时候：{0}": ["什麼時候：{0}", "When: {0}"],
  "用得到：{0}": ["用得到：{0}", "Uses: {0}"],
  "每次会用一点 Muse 额度。": ["每次會用一點 Muse 額度。", "Each time uses a little of your Muse allowance."],
  "自己来的每天最多 {0} 次。": ["自己來的每天最多 {0} 次。", " By itself at most {0|once|# times} a day."],
  "不用 Muse 额度。": ["不用 Muse 額度。", "Uses no Muse allowance."],
  "打开": ["開啟", "On"],
  "每天几点": ["每天幾點", "Time of day"],
  "来一个": ["來一個", "Go"],
  "上一次的": ["上一次的", "Last one"],
  "这个本领需要更新房间。": ["這個本領需要更新房間。", "This skill needs a newer version of the room."],
  "拿掉的": ["拿掉的", "Put away"],
  "还没有。": ["還沒有。", "Nothing yet."],
  "看答案": ["看答案", "Show the answer"],
  "再来一个": ["再來一個", "Another one"],
  "下载": ["下載", "Download"],
  "保存或分享": ["儲存或分享", "Save or share"],
  "停下": ["停下", "Stop"],
  "这一篇还没有放好，晚点再试。": ["這一篇還沒有放好，晚點再試。", "This page is not ready yet. Try later."],
  // 官方原版
  "官方原版，和发布时一模一样。": ["官方原版，和釋出時一模一樣。", "Official original, exactly as released."],
  "这间房的程序改过 {0} 个文件，照常能用。": ["這間房的程式改過 {0} 個檔案，照常能用。", "{0|One file|# files} of this room’s program changed. It works as usual."],
  "这份程序没有官方签名。": ["這份程式沒有官方簽名。", "This program carries no official signature."],
  // 0.9.0
  "长按我，可以交代事情。长按家具和小摆设，就能搬动。": ["長按我，可以交代事情。長按家具和小擺設，就能搬動。", "Press and hold me to ask for help. Press and hold furniture or ornaments to move them."],
  "红叶": ["紅葉", "Red leaf"],
  "贝壳": ["貝殼", "Seashell"],
  "松果": ["松果", "Pinecone"],
  "羽毛": ["羽毛", "Feather"],
  "橡果": ["橡果", "Acorns"],
  "四叶草": ["四葉草", "Four-leaf clover"],
  "海玻璃": ["海玻璃", "Sea glass"],
  "圆石头": ["圓石頭", "Round stones"],
  "旧钥匙": ["舊鑰匙", "Old key"],
  "小铃铛": ["小鈴鐺", "Little bell"],
  "玻璃弹珠": ["玻璃彈珠", "Glass marbles"],
  "星星碎片": ["星星碎片", "Piece of a star"],
  "让它出去走走": ["讓它出去走走", "Let it go for a walk"],
  "每天自己出去走走，一天一次": ["每天自己出去走走，一天一次", "Goes for a walk by itself, once a day"],
  "叫它回来": ["叫它回來", "Call it back"],
  "{0}出门了": ["{0}出門了", "{0} is out"],
  "我出去走走，上午就回来。": ["我出去走走，上午就回來。", "Gone for a walk. Back this morning."],
  "我出去走走，中午回来。": ["我出去走走，中午回來。", "Gone for a walk. Back around noon."],
  "我出去走走，下午回来。": ["我出去走走，下午回來。", "Gone for a walk. Back this afternoon."],
  "我出去走走，傍晚回来。": ["我出去走走，傍晚回來。", "Gone for a walk. Back by evening."],
  "我出去走走，晚一点回来。": ["我出去走走，晚一點回來。", "Gone for a walk. Back a bit later."],
  "叫一声，它马上就回来。": ["叫一聲，它馬上就回來。", "Call, and it comes straight back."],
  "我出去走走，很快回来。": ["我出去走走，很快回來。", "I’m off for a walk. Back soon."],
  "我回来了！有东西给你看，点我。": ["我回來了！有東西給你看，點我。", "I’m back! I have something to show you. Tap me."],
  "来了来了！": ["來了來了！", "Coming, coming!"],
  "我在家里翻到一张旧照片": ["我在家裡翻到一張舊照片", "I found an old photo in the room"],
  "我在家里翻到一张旧便签": ["我在家裡翻到一張舊便條", "I found an old note in the room"],
  "{0}放进来的": ["{0}放進來的", "Added on {0}"],
  "我捡到了{0}，送给你": ["我撿到了{0}，送給你", "I found this for you: {0}"],
  "收藏了 {0} 件，一共 {1} 件": ["收藏了 {0} 件，一共 {1} 件", "{0} of {1} collected"],
  "摆进房间": ["擺進房間", "Put it in the room"],
  "路上听来的小故事": ["路上聽來的小故事", "A little story from my walk"],
  "路上听来的笑话": ["路上聽來的笑話", "A joke from my walk"],
  "我在路上想起一首诗": ["我在路上想起一首詩", "A poem came to me on the way"],
  "看整首": ["看整首", "Read it all"],
  "再看一次它带回来的": ["再看一次它帶回來的", "See what it brought back"],
  "今天已经出去过了。": ["今天已經出去過了。", "I’ve been out already today."],
  "出去走走": ["出去走走", "Gone for a walk"],
  "上午回来": ["上午回來", "back this morning"],
  "中午回来": ["中午回來", "back at noon"],
  "下午回来": ["下午回來", "back later today"],
  "傍晚回来": ["傍晚回來", "back by evening"],
  "晚点回来": ["晚點回來", "back later"],
  "放好了。按住它就能挪地方。": ["放好了。按住它就能挪地方。", "There it is. Press and hold it to move it."],
  "编号是随机的，不含你的资料。": ["編號是隨機的，不含你的資料。", "The number is random and says nothing about you."],
  "（还在准备）": ["（還在準備）", " (still in the making)"],
  "还在准备": ["還在準備", "In the making"],
  "一本新书": ["一本新書", "A new book"],
  // 0.10.0
  "拿起来了，拖到喜欢的地方再松手。": ["拿起來了，拖到喜歡的地方再鬆手。", "Picked up. Drag it where you like, then let go."],
  "它固定在墙上，搬不动，可以先收起来。": ["它固定在牆上，搬不動，可以先收起來。", "It is fixed to the wall and cannot be moved, but you can put it away."],
  "收进储物间了，点菜单里的“布置”就能拿回来。": ["收進儲藏室了，點選單裡的「布置」就能拿回來。", "It is in the storeroom. Tap Arrange in the menu to bring it back."],
  "听不到声音时，依次点这三个，看哪一个响。把结果和这一页的截图告诉帮你装的人。": ["聽不到聲音時，依次點這三個，看哪一個響。把結果和這一頁的截圖告訴幫你裝的人。", "If you hear nothing, tap these three in turn and note which one sounds. Send that and a screenshot of this page to whoever helped you install."],
  "试声 {0}": ["試聲 {0}", "Test {0}"],
  "只开叫声时，手机静音就听不见。开着音乐就不受影响。": ["只開叫聲時，手機靜音就聽不見。開著音樂就不受影響。", "With only the pet’s sounds on, a silenced phone stays quiet. With music on, it does not."],
  "已摆出": ["已擺出", "In the room"],
  "已摆 {0} 件": ["已擺 {0} 件", "{0} in the room"],
  "在这里，已经摆出来了。": ["在這裡，已經擺出來了。", "Here it is, already in the room."],
  "它在收起来的家具上，把家具搬出来就能看到。": ["它在收起來的家具上，把家具搬出來就能看到。", "It stands on furniture you stored. Bring that back to see it."],
  "房间免费。手上有兑换码的，可以在这里输入。只有这时房间才会连到 {0}，送出兑换码和房间编号，取回你的东西。": ["房間免費。手上有兌換碼的，可以在這裡輸入。只有這時房間才會連到 {0}，送出兌換碼和房間編號，取回你的東西。", "The room is free. If you hold a redeem code, enter it here. Only then does the room contact {0}: it sends the code and the room number, and brings back your things."],
  "输入兑换码": ["輸入兌換碼", "Enter a code"],
  "存储柜": ["儲存櫃", "Files"],
  "我的上传": ["我的上傳", "My uploads"],
  "图片": ["圖片", "Pictures"],
  "文档": ["文件", "Documents"],
  "视频": ["影片", "Videos"],
  "音频": ["音訊", "Audio"],
  "其他": ["其他", "Other"],
  "储存空间": ["儲存空間", "Storage"],
  "明细": ["明細", "Details"],
  "已用 {0} · 可用 {1} · 总共 {2}": ["已用 {0} · 可用 {1} · 總共 {2}", "{0} used · {1} free · {2} in all"],
  "已用 {0}": ["已用 {0}", "{0} used"],
  "你的文件": ["你的檔案", "Your files"],
  "拿掉的文件": ["拿掉的檔案", "Taken out"],
  "拿掉的文件 {0}": ["拿掉的檔案 {0}", "Taken out: {0}"],
  "系统和别的程序": ["系統和別的程式", "System and other programs"],
  "这是 Muse 的电脑报的数字，真正能用的可能少一些。": ["這是 Muse 的電腦報的數字，真正能用的可能少一些。", "These are the numbers of your Muse computer. What you can really use may be less."],
  "{0} 个": ["{0} 個", "{0}"],
  "点开任何文件都能预览、下载。文件只存在你自己的 Muse 里。房间的备份不含这些文件，重要的请另外留一份。": ["點開任何檔案都能預覽、下載。檔案只存在你自己的 Muse 裡。房間的備份不含這些檔案，重要的請另外留一份。", "Tap any file to preview or download it. Files stay in your own Muse. A backup of the room does not contain them, so keep another copy of anything important."],
  "存储柜没打开，关上再试一次。": ["儲存櫃沒開啟，關上再試一次。", "The cabinet did not open. Close it and try again."],
  "再看 200 个": ["再看 200 個", "Show 200 more"],
  "没有找到，换个词试试。": ["沒有找到，換個詞試試。", "Nothing found. Try another word."],
  "这里还是空的。": ["這裡還是空的。", "Nothing here yet."],
  "拿掉的文件留 {0} 天，之后彻底删除。": ["拿掉的檔案留 {0} 天，之後徹底刪除。", "What you take out is kept for {0} days, then deleted for good."],
  "再点一次，彻底删除 {0} 个文件": ["再點一次，徹底刪除 {0} 個檔案", "Tap again to delete {0} for good"],
  "现在就清空": ["現在就清空", "Empty it now"],
  "没有放成": ["沒有放成", "Not stored"],
  "等着": ["等著", "Waiting"],
  "再试": ["再試", "Try again"],
  "不放了": ["不放了", "Cancel"],
  "搜文件名": ["搜檔名", "Search file names"],
  "放文件": ["放檔案", "Add files"],
  "{0} 太大了，一个文件最多 {1}。": ["{0} 太大了，一個檔案最多 {1}。", "{0} is too large. One file can be {1} at most."],
  "收好了 {0} 个，放在{1}。": ["收好了 {0} 個，放在{1}。", "Stored {0}: {1}."],
  "没有取回来，再试一次。": ["沒有取回來，再試一次。", "It did not come back. Try again."],
  "这台设备打不开这种格式，可以下载后再看。": ["這台裝置打不開這種格式，可以下載後再看。", "This device cannot open this format. Download it to see it."],
  "这个文件比较大，取回来要等一会儿，只能下载，不在这里打开。": ["這個檔案比較大，取回來要等一會兒，只能下載，不在這裡開啟。", "This is a large file. Getting it takes a while, and it can only be downloaded, not opened here."],
  "取回来": ["取回來", "Get it"],
  "这种文件在这里打不开，下载后再看。": ["這種檔案在這裡打不開，下載後再看。", "This kind of file does not open here. Download it to see it."],
  "文件名": ["檔名", "File name"],
  "改名": ["改名", "Rename"],
  "分类": ["分類", "Kind"],
  "改好了。": ["改好了。", "Renamed."],
  "放到{0}里了。": ["放到{0}裡了。", "Moved to {0}."],
  "拿掉了，{0} 天内还能在“拿掉的文件”里找回来。": ["拿掉了，{0} 天內還能在「拿掉的檔案」裡找回來。", "Taken out. For {0} days you can get it back under “Taken out”."],
  "正在打开…": ["正在開啟…", "Opening…"],
  "没有标题": ["沒有標題", "No title"],
  "来自日历": ["來自行事曆", "From your calendar"],
  "手机日历": ["手機行事曆", "Phone calendar"],
  "接上日历": ["接上行事曆", "Connect"],
  "正在请 Muse 读日历，十几秒到一两分钟，不用等。": ["正在請 Muse 讀行事曆，十幾秒到一兩分鐘，不用等。", "Your Muse is reading the calendar. It takes from some seconds to a minute or two; no need to wait."],
  "这次没有读到，先看手机日历有没有连到 Muse。": ["這次沒有讀到，先看手機行事曆有沒有連到 Muse。", "It could not be read this time. Check that your phone's calendar is connected to Muse."],
  "{0} 读过，接下来 {1} 天有 {2} 件。": ["{0} 讀過，接下來 {1} 天有 {2} 件。", "Read {0}. In the next {1} days: {2}."],
  "再读一次": ["再讀一次", "Read again"],
  "不接了，清掉": ["不接了，清掉", "Disconnect and clear"],
  "接上后，你的 Muse 会读接下来 {0} 天的日历，和待办排在一起。只读，不会改你的日历。内容只存在这间房里，拍照和备份都不带。每读一次会用一点 Muse 额度，一天最多自动读三次。": ["接上後，你的 Muse 會讀接下來 {0} 天的行事曆，和待辦排在一起。只讀，不會改你的行事曆。內容只存在這間房裡，拍照和備份都不帶。每讀一次會用一點 Muse 額度，一天最多自動讀三次。", "Once connected, your Muse reads the next {0} days of your calendar and shows them beside your to-dos. It only reads and never changes your calendar. What it reads stays in this room, and is left out of photos and backups. Each reading uses a little of your Muse allowance, at most three a day by itself."],
  "日历收起来了，读过的内容也清掉了。": ["行事曆收起來了，讀過的內容也清掉了。", "The calendar is put away, and what was read is deleted."],
  "示例：牙医": ["示例：牙醫", "Example: dentist"],
  "示例：去海边": ["示例：去海邊", "Example: to the seaside"],
  "画面停住了，东西都还在。": ["畫面停住了，東西都還在。", "The picture has stopped. Everything is still here."],
  "重新打开房间": ["重新開啟房間", "Open the room again"],
  "画面不对劲的时候点一下，东西不会少。": ["畫面不對勁的時候點一下，東西不會少。", "If the picture looks wrong, tap here. Nothing gets lost."],
  "视频又卡住了。可以再点播放，或者下载后再看。": ["影片又卡住了。可以再點播放，或者下載後再看。", "The video stopped again. Tap play once more, or download it."],
  "好。以后想接，在待办盒最下面。": ["好。以後想接，在待辦盒最下面。", "All right. You can connect it later at the bottom of this box."],
  "要不要把手机日历接进来，和待办排在一起？只读，不会改你的日历，每次读会用一点 Muse 额度。": ["要不要把手機行事曆接進來，和待辦排在一起？只讀，不會改你的行事曆，每次讀會用一點 Muse 額度。", "Show your phone's calendar beside your to-dos? It is only read, never changed. Each reading uses a little Muse allowance."],
  "接上手机日历？": ["接上手機行事曆？", "Connect your calendar?"],
  "内容只存在这间房里。以后随时能在待办盒里改。": ["內容只存在這間房裡。以後隨時能在待辦盒裡改。", "What it reads stays in this room. You can change this any time in the to-do box."],
  "好": ["好", "Yes"],
  "先不用": ["先不用", "Not now"],
  "拍账单或请帖": ["拍賬單或請帖", "Photograph a bill or invitation"],
  "看照片": ["看照片", "See photo"],
  "收起照片": ["收起照片", "Hide photo"],
  "记下来": ["記下來", "Remember this"],
  "正在请 Muse 看照片，几秒钟就好。": ["正在請 Muse 看照片，幾秒鐘就好。", "Your Muse is looking at the photo. It takes a few seconds."],
  "我读到的是这些，请对照照片看一眼，不对就改。": ["我讀到的是這些，請對照照片看一眼，不對就改。", "This is what I read. Compare it with the photo and correct what is wrong."],
  "没有读出来，请自己填一下。": ["沒有讀出來，請自己填一下。", "It could not be read. Please fill it in yourself."],
  "是什么": ["是什麼", "What it is"],
  "金额": ["金額", "Amount"],
  "地点": ["地點", "Place"],
  "不要了": ["不要了", "Discard"],
  "请每天 {0} 调用“{1}”这个空间的 phoneNote，不带参数。如果 send 是 true，就把 text 原样发成手机通知；如果是 false，就什么都不发。": ["請每天 {0} 呼叫「{1}」這個空間的 phoneNote，不帶引數。如果 send 是 true，就把 text 原樣發成手機通知；如果是 false，就什麼都不發。", "Every day at {0}, call phoneNote of my space “{1}”, without arguments. If send is true, send me text as a phone notification, unchanged. If it is false, send nothing."],
  "手机提醒": ["手機提醒", "Phone reminders"],
  "上次来看：{0}。": ["上次來看：{0}。", "Last checked: {0}."],
  "还差一步：把下面这句话发给你的 Muse，只要一次。": ["還差一步：把下面這句話發給你的 Muse，只要一次。", "One more step: send the sentence below to your Muse, just once."],
  "改了时间，要再发一次给 Muse。": ["改了時間，要再發一次給 Muse。", "If you change the time, send it to your Muse again."],
  "关掉": ["關掉", "Turn off"],
  "每天看一眼盒子，今天、明天和三天后要办的事，还有昨天没办的，发到手机上。没有事就不打扰。锁屏上会看到事情的名字。": ["每天看一眼盒子，今天、明天和三天後要辦的事，還有昨天沒辦的，發到手機上。沒有事就不打擾。鎖屏上會看到事情的名字。", "Once a day it looks into the box and sends to your phone what is due today, tomorrow and in three days, and what was left from yesterday. Nothing due, no message. The names of things show on the lock screen."],
  "关掉了。Muse 里那个每天的定时也可以请它删掉。": ["關掉了。Muse 裡那個每天的定時也可以請它刪掉。", "Turned off. You can also ask your Muse to delete the daily schedule."],
  "照片会和这件事一起留在房间里，备份也会带上。不想留下的号码，请先遮住再拍。": ["照片會和這件事一起留在房間裡，備份也會帶上。不想留下的號碼，請先遮住再拍。", "The photo stays in the room with this to-do, and goes into backups. Cover any numbers you do not want to keep before you take it."],
  "播放": ["播放", "Play"],
  "暂停": ["暫停", "Pause"],
  "进度": ["進度", "Position"],
  "静音": ["靜音", "Mute"],
  "转过来": ["轉過來", "Turn sideways"],
  "放大": ["放大", "Enlarge"],
  "缩小": ["縮小", "Make small"],
  "早上一封信": ["早上一封信", "A morning letter"],
  "昨晚很安静，窗台我巡过两遍。": ["昨晚很安靜，窗臺我巡過兩遍。", "It was a quiet night. I checked the windowsill twice."],
  "我先醒的，屋里的东西都在原处。": ["我先醒的，屋裡的東西都在原處。", "I woke first. Everything in the room is where it was."],
  "新的一天，我先替你看了一眼。": ["新的一天，我先替你看了一眼。", "A new day. I had a look at it for you."],
  "垫子我踩平了，等你来坐。": ["墊子我踩平了，等你來坐。", "I have flattened the cushion. It is ready for you."],
  "我在地毯上打了个滚，然后来写信。": ["我在地毯上打了個滾，然後來寫信。", "I rolled on the rug, then sat down to write."],
  "门口没有动静，屋里暖和。": ["門口沒有動靜，屋裡暖和。", "Nothing stirring at the door, and it is warm in here."],
  "昨天的事昨天放好，今天的写在下面。": ["昨天的事昨天放好，今天的寫在下面。", "Yesterday is put away. Today is below."],
  "我把今天的事排了一下，不多不少。": ["我把今天的事排了一下，不多不少。", "I have put today in order, no more and no less."],
  "窗外亮了，我坐在这里等你。": ["窗外亮了，我坐在這裡等你。", "It is light outside. I am sitting here waiting for you."],
  "先坐一会儿，再看下面也不迟。": ["先坐一會兒，再看下面也不遲。", "Sit for a moment first. The rest can wait."],
  "早上好。": ["早上好。", "Good morning."],
  "下午好。": ["下午好。", "Good afternoon."],
  "晚上好。": ["晚上好。", "Good evening."],
  "今天盒子里没有事，慢慢来。": ["今天盒子裡沒有事，慢慢來。", "Nothing in the box today. Take your time."],
  "还没办的": ["還沒辦的", "Still open"],
  "明天": ["明天", "Tomorrow"],
  "今天翻到的一页": ["今天翻到的一頁", "Today’s page"],
  "你从前贴的一张": ["你從前貼的一張", "A note you once put up"],
  "去看待办": ["去看待辦", "Go to the to-dos"],
  "去读这一页": ["去讀這一頁", "Read this page"],
  "每天早上五点后第一次来，门口会有一封信。": ["每天早上五點後第一次來，門口會有一封信。", "When you first come in after five in the morning, a letter lies by the door."],
  "手机提醒也换成了信的短版，每天一条。": ["手機提醒也換成了信的短版，每天一條。", " The phone reminder is now the short form of the letter, one a day."],
  "看今天的信": ["看今天的信", "Read today’s letter"],
  "每天早上五点后第一次来，门口会有一封信：今天和明天的事、还没办的事、今天翻到的一页书，有时还有你从前贴的一张便签。信在房间里写好，不用 Muse 额度。": ["每天早上五點後第一次來，門口會有一封信：今天和明天的事、還沒辦的事、今天翻到的一頁書，有時還有你從前貼的一張便條。信在房間裡寫好，不用 Muse 額度。", "When you first come in after five in the morning, a letter lies by the door: today and tomorrow, what is still open, today’s page of a book, and now and then an old note of yours. The room writes it itself and uses no Muse allowance."],
  "开着手机提醒的话，提醒会换成信的短版，每天一条。日历只写有几件，不写内容。": ["開著手機提醒的話，提醒會換成信的短版，每天一條。日曆只寫有幾件，不寫內容。", "With phone reminders on, the reminder becomes the short form of the letter, one a day. Of your calendar it gives only the number of events, never what they are."],
  "写好了，今天的信在门口。": ["寫好了，今天的信在門口。", "Written. Today’s letter is by the door."],
  "拆开今天的信": ["拆開今天的信", "Open today’s letter"],
  "有你的一封信，在门口。": ["有你的一封信，在門口。", "There is a letter for you by the door."],
  // 领到东西的窗口
  "领到了": ["領到了", "You got it"],
  "你已经有了": ["你已經有了", "You already have it"],
  "房间风格": ["房間風格", "Room style"],
  "家具和摆件": ["家具和擺件", "Furniture and ornaments"],
  "书": ["書", "Book"],
  "宠物": ["寵物", "Pet"],
  "新东西": ["新東西", "Something new"],
  "现在换上": ["現在換上", "Use it now"],
  "翻开看看": ["翻開看看", "Open it"],
  "翻开那本书": ["翻開那本書", "Open that book"],
  "换它来": ["換它來", "Bring it in"],
  "打开看看": ["開啟看看", "Take a look"],
  "看看它在哪里": ["看看它在哪裡", "Show me where it is"],
  "现在用的就是它。": ["現在用的就是它。", "You are using it now."],
  "以后再说": ["以後再說", "Later"],
  "就这样": ["就這樣", "Keep it"],
  "换好了": ["換好了", "Changed"],
  "换回“{0}”": ["換回「{0}」", "Go back to “{0}”"],
  "你的东西一样没少。不喜欢的话，可以换回来。": ["你的東西一樣沒少。不喜歡的話，可以換回來。", "All your things are still here. If you don’t like it, you can go back."],
  "名字和亲密度都没变。不喜欢的话，可以换回来。": ["名字和親密度都沒變。不喜歡的話，可以換回來。", "The name and the affection are the same. If you don’t like it, you can go back."],
  "换回来了，你的东西一样没少。": ["換回來了，你的東西一樣沒少。", "Back to how it was. All your things are still here."],
  "以后点右下角的小房子，再点现在的风格名，随时能换。": ["以後點右下角的小房子，再點現在的風格名，隨時能換。", "Later: tap the little house at the bottom right, then the name of the current style. You can change it any time."],
  "以后点右下角的小房子，再点“布置”，它就在那一排里。": ["以後點右下角的小房子，再點「布置」，它就在那一排裡。", "Later: tap the little house at the bottom right, then Arrange. It is in that row."],
  "它已经放在书架上，随时能翻。": ["它已經放在書架上，隨時能翻。", "It is on your bookshelf. Open it any time."],
  "名字和亲密度都留着。以后在宠物那一页点“换一只宠物”，随时能换。": ["名字和親密度都留著。以後在寵物那一頁點「換一隻寵物」，隨時能換。", "The name and the affection stay. You can change pets any time on the pet’s page: tap “Change pet”."],
  "以后点宠物的名字，再点“本领”。要用 Muse 额度的，打开以后才会用。": ["以後點寵物的名字，再點「本領」。要用 Muse 額度的，開啟以後才會用。", "Later: tap the pet’s name, then Skills. One that uses your Muse allowance only does so after you turn it on."],
  "更新房间以后才能用。": ["更新房間以後才能用。", "It needs a newer version of the room."],
  "空间的名字": ["空間的名字", "The name of the space"],
  "房间里已经改好了。Muse 空间列表里的名字，房间自己改不了。想一起改，就把这句话发给你的 Muse：": ["房間裡已經改好了。Muse 空間列表裡的名字，房間自己改不了。想一起改，就把這句話發給你的 Muse：", "The room has its new name. The room cannot change the name in your list of Muse spaces. To change that too, send this to your Muse:"],
  "把我的“{0}”小房间所在的空间，显示名称改成“{1}”，只改名称，别的都不动。": ["把我的「{0}」小房間所在的空間，顯示名稱改成「{1}」，只改名稱，別的都不動。", "Change the display name of the space with my “{0}” room to “{1}”. Only the name, nothing else."],
  "这份礼物已经领完，或过了领取的日子。": ["這份禮物已經領完，或過了領取的日子。", "This gift has run out, or the time to claim it has passed."],
  "安装时兑换被关掉了，所以现在还不能用码。码没有用掉，房间里的东西也都在。想打开，就把这句话发给你的 Muse：": ["安裝時兌換被關掉了，所以現在還不能用碼。碼沒有用掉，房間裡的東西也都在。想開啟，就把這句話發給你的 Muse：", "Redeeming was turned off when the room was installed, so codes do not work yet. Your code is not used up, and everything in the room is still here. To turn it on, send this to your Muse:"],
  "打开我小房间的兑换：照它说明书里的办法打开，再构建一次。房间里的东西都不要动。": ["開啟我小房間的兌換：照它說明書裡的辦法開啟，再構建一次。房間裡的東西都不要動。", "Turn on redeeming in my little room, the way its instructions describe, and build it once. Leave everything in the room as it is."],
  "这间房的程序被改过，兑换用不了。码没有用掉，房间里的东西也都在。想恢复，就把这句话发给你的 Muse：": ["這間房的程式被改過，兌換用不了。碼沒有用掉，房間裡的東西也都在。想恢復，就把這句話發給你的 Muse：", "The program of this room was changed, so codes do not work. Your code is not used up, and everything in the room is still here. To put it right, send this to your Muse:"],
  "用最新的安装包把我的小房间原地更新一次，并打开兑换。房间里的东西都不要动。": ["用最新的安裝包把我的小房間原地更新一次，並開啟兌換。房間裡的東西都不要動。", "Update my little room in place with the newest package and turn on redeeming. Leave everything in the room as it is."],
  "弄好以后重新打开房间，再输入兑换码。": ["弄好以後重新開啟房間，再輸入兌換碼。", "Then open the room again and enter your code."],
  "知道了": ["知道了", "OK"],
  "收起来了，点下面那一排里的它就能再摆出来。": ["收起來了，點下面那一排裡的它就能再擺出來。", "Put away. Tap it in the row below to set it out again."],
  "收起来了，点菜单里的“布置”，再点它就能摆出来。": ["收起來了，點選單裡的「布置」，再點它就能擺出來。", "Put away. Tap Arrange in the menu, then tap it to set it out again."],
  // 新版本的信
  "从这个链接更新我的“{0}”小房间：{1} 。在原来的空间里更新，房间里的东西都不要动。": ["從這個連結更新我的「{0}」小房間：{1} 。在原來的空間裡更新，房間裡的東西都不要動。", "Update my little room “{0}” from this link: {1} . Update it in the space it is in, and leave everything in the room as it is."],
  "新版本提醒": ["新版本提醒", "New versions"],
  "已经关掉，房间不会自己去看有没有新版本。": ["已經關掉，房間不會自己去看有沒有新版本。", "Off. The room does not look for new versions by itself."],
  "每周最多去 GitHub 看一次有没有新版本，只读版本号和几句说明，不送出你的资料，也不会自己更新。": ["每週最多去 GitHub 看一次有沒有新版本，只讀版本號和幾句說明，不送出你的資料，也不會自己更新。", "At most once a week the room looks on GitHub for a new version. It reads the number and a few lines, sends nothing of yours, and never updates itself."],
  "正在看…": ["正在看…", "Looking…"],
  "有新版本 {0}。": ["有新版本 {0}。", "There is a new version, {0}."],
  "现在用的已经是最新版。": ["現在用的已經是最新版。", "You have the newest version."],
  "连上了 GitHub，还没有公开的版本。": ["連上了 GitHub，還沒有公開的版本。", "GitHub answered. There is no public version yet."],
  "上次没有连上，不影响房间。": ["上次沒有連上，不影響房間。", "There was no answer last time. The room works all the same."],
  "看看有什么新东西": ["看看有什麼新東西", "See what is new"],
  "现在看一次": ["現在看一次", "Look now"],
  "试看新版本的信": ["試看新版本的信", "Try the letter about a new version"],
  "有你的一封信！点我，我拿给你。": ["有你的一封信！點我，我拿給你。", "There is a letter for you! Tap me and I will bring it."],
  "{0}叼来的信": ["{0}叼來的信", "A letter from {0}"],
  "看看我叼来的信": ["看看我叼來的信", "Read the letter I brought"],
  "这句话复制好了。贴给你的 Muse，它就会在这间房里换上：": ["這句話複製好了。貼給你的 Muse，它就會在這間房裡換上：", "Copied. Paste this to your Muse, and it will put the new things into this room:"],
  "把这句话发给你的 Muse，它就会在这间房里换上：": ["把這句話發給你的 Muse，它就會在這間房裡換上：", "Send this to your Muse, and it will put the new things into this room:"],
  "换好以后，我在家等你。": ["換好以後，我在家等你。", "When it is done, I will be here waiting for you."],
  "我今天出门，听说家里可以添新东西了。": ["我今天出門，聽說家裡可以添新東西了。", "I was out today, and I heard there are new things for our home."],
  "要不要一起换上？你的照片、便签和我，都还在。": ["要不要一起換上？你的照片、便條和我，都還在。", "Shall we put them in together? Your photos, your notes and I will all still be here."],
  "好，换上": ["好，換上", "Yes, let’s"],
  "过几天再说": ["過幾天再說", "Another day"],
  "{0}新版本 {1}，这间房现在是 {2}。不换也照常能用。": ["{0}新版本 {1}，這間房現在是 {2}。不換也照常能用。", "{0} {1} is out. This room is {2}. It works as before without the change."],
  "好呀，过几天我再叼来给你看。": ["好呀，過幾天我再叼來給你看。", "All right. I will bring it again in a few days."],
  "换好了，谢谢你！": ["換好了，謝謝你！", "All done. Thank you!"],
  "照片墙现在最多挂 6 张，老照片我收在存储柜的图片里，一张都没丢。": ["照片牆現在最多掛 6 張，老照片我收在儲存櫃的圖片裡，一張都沒丟。", "The wall now holds 6 photos. I keep the older ones with the pictures in the cabinet. Not one is lost."],
  "存储柜里的照片": ["儲存櫃裡的照片", "Photos in the cabinet"],
  "墙上最多 6 张，新的会把老的换进存储柜，一张都不会丢。一次可以选好几张。": ["牆上最多 6 張，新的會把老的換進儲存櫃，一張都不會丟。一次可以選好幾張。", "The wall holds 6. New photos move the oldest into the cabinet, and none are lost. You can choose several at once."],
  "收进存储柜": ["收進儲存櫃", "Put in the cabinet"],
  "挂上墙": ["掛上牆", "Hang on the wall"],
  "收进存储柜的图片里了。": ["收進儲存櫃的圖片裡了。", "It is with the pictures in the cabinet now."],
  "挂到{0}上了。最早的那张收进了存储柜的图片里。": ["掛到{0}上了。最早的那張收進了儲存櫃的圖片裡。", "Hung up: {0}. The oldest one went to the pictures in the cabinet."],
  "可以挂上墙": ["可以掛上牆", "Can go on the wall"],
  "从墙上换下来的照片也在“图片”里，备份里有它们。": ["從牆上換下來的照片也在「圖片」裡，備份裡有它們。", "Photos that were on the wall are under Pictures too, and those are in the backup."],
  "正在收照片，{0} / {1}": ["正在收照片，{0} / {1}", "Taking in photos, {0} / {1}"],
  "{0} 张挂上墙了。": ["{0} 張掛上牆了。", "{0} are on the wall."],
  "另外 {0} 张收进了存储柜的图片里。": ["另外 {0} 張收進了儲存櫃的圖片裡。", "{0} more went to the pictures in the cabinet."],
  "有 {0} 张打不开，没有放进来。": ["有 {0} 張打不開，沒有放進來。", "{0} could not be opened and were left out."],
  "挂上第一张照片？": ["掛上第一張照片？", "Hang your first photo?"],
  "挑一张你喜欢的，{0}帮你挂到墙上。": ["挑一張你喜歡的，{0}幫你掛到牆上。", "Choose one you like, and {0} will hang it on the wall."],
  "好，选一张照片": ["好，選一張照片", "Yes, choose a photo"],
  "以后想挂，点右下角的小房子，再点“{0}”。": ["以後想掛，點右下角的小房子，再點「{0}」。", "To hang one later, tap the little house at the bottom right, then “{0}”."],
  "正在收照片…": ["正在收照片…", "Taking in the photo…"],
  "挂好了，就在这里。": ["掛好了，就在這裡。", "It is up, right here."],
  "你的 Muse 里有一块存文件的地方，就是这个柜子。照片、视频、文档都能放进来，随时打开看，也能下载。": ["你的 Muse 裡有一塊存檔案的地方，就是這個櫃子。照片、影片、文件都能放進來，隨時打開看，也能下載。", "Your Muse has a place to keep files, and it is this cabinet. Put in photos, videos and documents, open them any time, or download them."],
  "这里有{0}，每天翻好一页给你看。喜欢的可以收藏，看不懂的可以请 Muse 讲一讲。": ["這裡有{0}，每天翻好一頁給你看。喜歡的可以收藏，看不懂的可以請 Muse 講一講。", "Here are {0}, with a page opened for you each day. Save the ones you like, or ask Muse to explain one."],
  "想到什么，写一张便签贴在这里。也可以贴一个网址，Muse 会帮你看看里面写什么。": ["想到什麼，寫一張便條貼在這裡。也可以貼一個網址，Muse 會幫你看看裡面寫什麼。", "Write down a thought and stick it here. You can also paste a link, and Muse will read it for you."],
  "要办的事放进这个盒子，可以写上日子。账单、请帖拍张照，Muse 会帮你把日期记下来。": ["要辦的事放進這個盒子，可以寫上日子。帳單、請帖拍張照，Muse 會幫你把日期記下來。", "Put things to do in this box, with a date if you like. Take a photo of a bill or an invitation, and Muse will note the date for you."],
  "现在还有 {0} 可用。": ["現在還有 {0} 可用。", "{0} free right now."],
  "想再看一遍，点右下角的小房子，再点“{0}”。": ["想再看一遍，點右下角的小房子，再點「{0}」。", "To see this again, tap the little house at the bottom right, then “{0}”."],
  "带我看一圈": ["帶我看一圈", "Show me around"],
  "跳过": ["跳過", "Skip"],
  "下一个": ["下一個", "Next"],
  "换个样子": ["換個樣子", "A new look"],
  "同一间房可以换成别的样子，你的东西一样不少。想换的时候，点右下角的小房子，再点“{0}”。": ["同一間房可以換成別的樣子，你的東西一樣不少。想換的時候，點右下角的小房子，再點「{0}」。", "The same room can wear another style, and all your things stay. To change it, tap the little house at the bottom right, then “{0}”."],
  "这是“{0}”。": ["這是「{0}」。", "This is “{0}”."],
};
const LANGS = ['hans', 'hant', 'en'], TAG = { hans: 'zh-Hans', hant: 'zh-Hant-TW', en: 'en' };
const zhOf = l => /hant|-(tw|hk|mo)\b/i.test(l) ? 'hant' : 'hans';
const deviceLang = () => { const l = navigator.language || 'en'; return /^zh/i.test(l) ? zhOf(l) : 'en'; };
/* 英文界面里读中文书，用哪一种字：看设备还会哪一种中文 */
const zhSide = () => LANG !== 'en' ? LANG : zhOf((navigator.languages || []).find(l => /^zh/i.test(l)) || 'zh');
let LANG = 'hans';
const setLang = l => { LANG = LANGS.includes(l) ? l : deviceLang(); document.documentElement.lang = TAG[LANG]; return LANG; };
function _(s, ...a) {
  const w = WORDS[s], t = LANG === 'hans' || !w ? s : w[LANG === 'hant' ? 0 : 1];
  return t.replace(/\{(\d)(?:\|([^|}]*)\|([^}]*))?\}/g, (m, i, one, many) => one === undefined ? a[i] : +a[i] === 1 ? one : many.replace('#', a[i]));
}
/* 加进来的东西自己带三种名字；自带的查上面的表；都没有就用原名 */
const nameIn = o => o?.names?.[LANG] || _(o?.name || '');

// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 房间的规则：分类、日期、打卡、亲密度。网页和空间的服务器用同一份。
/* 亲密度的档位和礼物，要改数字只改这里。at 到几分；piece 摆进房间的东西；wear 穿在宠物身上；名字写的是猫的，狗的叫法和样子在 app.js；style 换得出来的一套房间；soon 还在准备，现在不能领 */
const GIFTS = [{ at: 10, level: '认识了', name: '猫耳小花盆', piece: 'love/pot' }, { at: 30, level: '熟悉', name: '小围巾', wear: 1 }, { at: 60, level: '亲近', name: '猫耳扶手椅', piece: 'love/chair' }, { at: 100, level: '默契', name: '任选一本新书', soon: 1 }, { at: 300, level: '一家人', name: '限定皮肤“树上猫窝”', style: 'nest' }];
/* 同一件东西最多摆几件，要改数字只改这里。小摆设 few 件；纪念品（礼物、出门捡到的、门牌）、放在地上的家具、挂墙的、和 one 里列的，各一件；整间房一共 all 件。旧房间里已经多摆的不动，只是不能再加 */
const MOST = { few: 3, all: 40, one: ['free/globe', 'free/fish', 'free/radio', 'free/horse', 'free/clock'], soft: ['free/cushion'], keep: ['love', 'finds', 'doorplate'] };
const mostOf = (piece, on) => MOST.soft.includes(piece) ? MOST.few : MOST.keep.includes(piece.split('/')[0]) || MOST.one.includes(piece) || on === 'floor' || on === 'wall' ? 1 : MOST.few;
const LEVELS = [[0, '初见'], ...GIFTS.map(g => [g.at, g.level])];
const PLACES = ['wall', 'board', 'box'];

/* 存储箱：按文件的种类和扩展名分成五类，不用问 Muse。大小的上限也只写在这里：step 是一次传多少（在真的 Muse 里一次 8 MB 能过，16 MB 不行），most 是一个文件最大多少，play 是在页面里打开的上限，再大的只给下载 */
const BOX = { step: 4 * 1048576, most: 500 * 1048576, play: 60 * 1048576, days: 30 };
const SORTS = { pic: /\.(jpe?g|png|gif|webp|heic|heif|bmp|svg|avif|tiff?|raw|dng)$/i, video: /\.(mp4|mov|m4v|webm|mkv|avi|3gp|wmv|mpe?g|ts)$/i, audio: /\.(mp3|m4a|aac|wav|flac|ogg|oga|opus|amr|aiff?|wma|midi?)$/i, doc: /\.(pdf|docx?|xlsx?|pptx?|txt|md|rtf|csv|tsv|epub|mobi|pages|numbers|key|odt|ods|odp|json|xml|html?|ics|vcf|log)$/i };
function sortFile(name, type) {
  for (const k in SORTS) if (SORTS[k].test(name)) return k;
  const t = String(type || ''); return t.startsWith('image/') ? 'pic' : t.startsWith('video/') ? 'video' : t.startsWith('audio/') ? 'audio' : /^text\/|pdf|word|excel|sheet|powerpoint|presentation|document|json|xml|epub/.test(t) ? 'doc' : 'other';
}
/* 日历：往后看几天，隔多久才自己再读一次（毫秒），一次最多记多少件 */
const CAL = { days: 14, every: 8 * 36e5, most: 60 };
/* 找文件：几个词都要有，大小写和全角半角不计较 */
const flat1 = s => String(s).normalize('NFKC').toLowerCase(), foundIn = (name, q) => flat1(q).split(/\s+/).filter(Boolean).every(w => flat1(name).includes(w));
const pad = n => String(n).padStart(2, '0');
const dayOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (day, n) => { const [y, m, d] = day.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return t.toISOString().slice(0, 10); };
const weekday = day => (new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7; // 周一是 0
const levelOf = love => { let i = 0; while (i + 1 < LEVELS.length && love >= LEVELS[i + 1][0]) i++; return i; };
const newPet = () => ({ love: 0, streak: 0, total: 0, last: '', day: '', pat: 0, feed: 0, play: 0, read: 0, got: [] });

// 摸头、喂食、玩球，每样每天加 1，一天最多 3。重复做照样有反应，只是不再加。摸过头又喂过食就算打卡。
// 断了几天，天数从 1 重新算，亲密度不扣。
function petAct(p, kind, day) {
  p = { ...newPet(), ...p }; if (day > p.day) Object.assign(p, { day, pat: 0, feed: 0, play: 0, read: 0 });
  let gain = 0, checked = false;
  if (kind === 'read') p.read = 1; else { if (!p[kind]) gain = 1; p[kind]++; }
  if (p.pat && p.feed && p.last !== p.day) { p.streak = p.last === addDays(p.day, -1) ? p.streak + 1 : 1; p.last = p.day; p.total++; checked = true; }
  const before = levelOf(p.love); p.love += gain;
  return { pet: p, gain, checked, up: levelOf(p.love) > before };
}
const ready = p => GIFTS.filter(g => !g.soon && p.love >= g.at && !(p.got || []).includes(g.at));
/* 领礼物：分数够、准备好了、没领过，才记下来 */
// 养出来的皮肤，领到以前不出现，也换不上
const earned = (p, id) => { const g = GIFTS.find(x => x.style === id); return !g || (p?.got || []).includes(g.at); };
function takeGift(p, at) { p = { ...newPet(), ...p }; if (!ready(p).some(g => g.at === at)) throw new Error('This present cannot be taken yet.'); return { ...p, got: [...p.got, at] }; }
const streakNow = (p, day) => p.last === day || p.last === addDays(day, -1) ? p.streak : 0;

// 每本书有自己的进度：今天读过就停在这一则，明天才翻到下一则；没读就一直等着。
const bookRead = (b, day) => { b = b || { n: 0, last: '' }; return b.last === day ? b : { n: b.n + 1, last: day }; };

const NUM = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
function num(s) { if (/^\d+$/.test(s)) return +s; if (s === '十') return 10; const m = s.match(/^([二两三]?)十([一二三四五六七八九]?)$/); if (m) return (m[1] ? NUM[m[1]] : 1) * 10 + (m[2] ? NUM[m[2]] : 0); return NUM[s] ?? NaN; }
const N = '(\\d{1,2}|[一二两三四五六七八九十]{1,3})';
// 从一句话里找日期和时间；找不到就是空的
// 繁体先换成规则里用的简体字，长度不变
const SAME = Object.fromEntries('點点後后號号週周禮礼這这個个兩两過过開开線线樓楼關关會会見见還还買买約约記记別别醒醒預预飯饭餐餐復复診诊複复辦办訂订續续費费繳缴歸归單单聚聚園园'.match(/../g).map(x => [x[0], x[1]]));
const plain = t => t.replace(/[\u4e00-\u9fff]/g, c => SAME[c] || c);
/* 英文的日期：today, tomorrow, Friday, next Monday, in 3 days, Jan 5, 5 January, 7pm, 7:30 */
const WD = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], MO = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], MONTH = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?', COUNT = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, ten: 10 };
function findDueEn(t, day) {
  t = t.toLowerCase(); let d = '', m; const [Y] = day.split('-').map(Number), on = (mo, dd) => { for (const y of [Y, Y + 1]) { const x = new Date(Date.UTC(y, mo, dd)), s = x.toISOString().slice(0, 10); if (x.getUTCMonth() !== mo) return ''; if (s >= day) return s; } return ''; };
  if (/\bday after tomorrow\b/.test(t)) d = addDays(day, 2); else if (/\b(tomorrow|tmrw)\b/.test(t)) d = addDays(day, 1); else if (/\b(today|tonight|this (morning|afternoon|evening))\b/.test(t)) d = day;
  else if ((m = t.match(/\bin (\d{1,2}|an?|one|two|three|four|five|six|seven|ten) (day|week)s?\b/))) d = addDays(day, (COUNT[m[1]] || +m[1]) * (m[2] === 'week' ? 7 : 1));
  else if ((m = t.match(new RegExp('\\b' + MONTH + ' (\\d{1,2})(?:st|nd|rd|th)?\\b(?!:)')))) d = on(MO.indexOf(m[1].slice(0, 3)), +m[2]); else if ((m = t.match(new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?(?: of)? ' + MONTH + '\\b')))) d = on(MO.indexOf(m[2].slice(0, 3)), +m[1]);
  else if ((m = t.match(/\b(next |this |on |by |every )?(mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(day)?\b/)) && (m[1] || m[3])) { const now = weekday(day), w = WD.indexOf(m[2].slice(0, 3)); d = addDays(day, m[1] === 'next ' ? w - now + 7 : (w - now + 7) % 7); }
  let time = ''; if ((m = t.match(/\b(\d{1,2})(?::(\d{2}))? ?([ap])\.?m\b|\b(\d{1,2}):(\d{2})\b|\b(noon|midnight)\b/))) { let h = m[6] === 'noon' ? 12 : m[6] ? 0 : +(m[1] ?? m[4]), mi = +(m[2] ?? m[5] ?? 0); if (m[3]) h = h % 12 + (m[3] === 'p' ? 12 : 0); else if (m[4] && h < 12 && /tonight|evening|dinner/.test(t)) h += 12; if (h < 24 && mi < 60 && m[6] !== 'midnight') { time = pad(h) + ':' + pad(mi); d = d || day; } }
  return d ? d + (time ? ' ' + time : '') : '';
}
function findDue(t, day) {
  if (!/[\u4e00-\u9fff]/.test(t)) return findDueEn(t, day); t = plain(t);
  let d = '', m; const [Y, M, D] = day.split('-').map(Number), ok = (y, mo, dd) => { const x = new Date(Date.UTC(y, mo - 1, dd)); return x.getUTCMonth() === mo - 1 && x.getUTCDate() === dd ? x.toISOString().slice(0, 10) : ''; };
  if ((m = t.match(new RegExp(N + '月' + N + '[日号]?')))) { d = ok(Y, num(m[1]), num(m[2])); if (d && d < day) d = ok(Y + 1, num(m[1]), num(m[2])); }
  else if ((m = t.match(/(大后天|后天|明天|明晚|明早|今天|今晚|今早)/))) d = addDays(day, { 大: 3, 后: 2, 明: 1, 今: 0 }[m[1][0]]);
  else if ((m = t.match(new RegExp('过?' + N + '天[后之以]')))) d = addDays(day, num(m[1]));
  else if ((m = t.match(/(下下|下|这|本)?个?(?:周|星期|礼拜)([一二三四五六日天末])/))) {
    const w = { 日: 6, 天: 6, 末: 5 }[m[2]] ?? NUM[m[2]] - 1, now = weekday(day), k = { 下: 7, 下下: 14 }[m[1]] || 0; let n = w - now + k; if (!m[1] && n < 0) n += 7; d = addDays(day, n);
  } else if ((m = t.match(new RegExp('(?:^|[^\\d月])' + N + '[号日](?![线楼院])')))) { d = ok(Y, M, num(m[1])); if (d && d < day) { const y = M === 12 ? Y + 1 : Y; d = ok(y, M % 12 + 1, num(m[1])); } }
  let time = '';
  if ((m = t.match(new RegExp('(凌晨|早上|上午|中午|下午|傍晚|晚上|今晚|明晚|今早|明早|早|晚)?' + N + '(?:点(半|一刻|三刻)?(\\d{1,2})?|[:：](\\d{2}))')))) {
    let h = num(m[2]); const mi = m[5] ? +m[5] : m[4] ? +m[4] : { 半: 30, 一刻: 15, 三刻: 45 }[m[3]] || 0; if (/下午|傍晚|晚/.test(m[1] || '') && h < 12) h += 12; if (m[1] === '中午' && h < 6) h += 12;
    const vague = !d && !m[1] && /^[一两]$/.test(m[2]); // “慢一点”不是一点钟
    if (h < 24 && mi < 60 && !vague) { time = pad(h) + ':' + pad(mi); d = d || day; }
  }
  return d ? d + (time ? ' ' + time : '') : '';
}
const TASK_EN = /\b(remember|remind|don.?t forget|appointment|meet(ing)?|call|pay|buy|pick up|return|book|due|deadline|dentist|doctor|dinner|lunch|breakfast|renew|submit|send|visit|flight|train)\b/i;
const TASK = /(记得|别忘|提醒|预约|约了|约好|要去|要交|要买|去买|缴费|交.{0,6}费|还给|归还|截止|到期|之前|开会|聚餐|饭局|复诊|取件|办理|订(票|位|餐|酒店)|续费)/;
// 先用规则摆好，不让人等；正式空间里 Muse 随后再看一眼，不对就改
function sortText(text, day) {
  const t = String(text).trim(), p = plain(t), en = !/[\u4e00-\u9fff]/.test(t), url = (t.match(/https?:\/\/[^\s<>"'，。]+/i) || [''])[0], due = url ? '' : findDue(t, day);
  if (!url && t.length <= 80 && (en ? due && (TASK_EN.test(t) || t.length < 60) || /^(remember to|don.?t forget|remind me|buy|call|pay|book|renew|return)\b/i.test(t) : TASK.test(p) || due && /[点:：前]|见|吃|会|到|交|还|去|买|看|约/.test(p))) return { to: 'box', due, url: '' };
  return { to: 'board', due: '', url };
}
function dueText(due, day, lang) {
  if (due && lang === 'en') { const [d, h] = due.split(' '), n = Math.round((Date.parse(d) - Date.parse(day)) / 864e5); return ({ '-1': 'yesterday', 0: 'today', 1: 'tomorrow' }[n] || new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })) + (h ? ', ' + h : ''); }
  if (!due) return ''; const [d, h] = due.split(' '), [, m, dd] = d.split('-').map(Number), n = Math.round((Date.parse(d) - Date.parse(day)) / 864e5);
  return ({ '-1': '昨天', 0: '今天', 1: '明天', 2: lang === 'hant' ? '後天' : '后天' }[n] || `${m} 月 ${dd} 日 ${lang === 'hant' ? '週' : '周'}${'一二三四五六日'[weekday(d)]}`) + (h ? ' ' + h : '');
}
/* 版本号比大小：0.16.0 比 0.15.9 新。认不出的都算不新 */
const newer = (a, b) => { const n = v => /^\d+(\.\d+){1,2}/.exec(String(v || ''))?.[0].split('.').map(Number), x = n(a), y = n(b); if (!x || !y) return false; for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
/* 兑换码 SJ-XXXX-XXXX-XXXX：抄错了返回空。最后一位用来检查前面 11 位 */
function cleanCode(v) {
  const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', m = String(v).toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, ''), t = m.length > 12 && m.startsWith('SJ') ? m.slice(2) : m;
  if (t.length !== 12 || [...t].some(c => !A.includes(c)) || A[[...t.slice(0, 11)].reduce((a, c, i) => a + A.indexOf(c) * (2 * i + 3), 0) % 32] !== t[11]) return '';
  return `SJ-${t.slice(0, 4)}-${t.slice(4, 8)}-${t.slice(8)}`;
}
const OWN = ['jiangnan', 'butter', 'capsule', 'nest'];
/* 出门：宠物一天最多出去一次。几点走、走多久由日期和房间号算出来，页面不用一直开着。
   带回来的只从房间里找：七天以前的照片或便签，没捡过的小收藏；都没有，或者被提早叫回来，就讲个故事、笑话，或背一首诗 */
const THINGS = ['leaf', 'shell', 'pinecone', 'feather', 'acorn', 'clover', 'seaglass', 'stone', 'key', 'bell', 'marble', 'star'];
const newOut = () => ({ day: '', from: 0, back: 0, home: 1, seen: 1, early: 0, kind: '', ref: '', told: 0, have: [] });
const dice = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h ^ h >>> 13) >>> 0; };
/* 今天翻到哪一篇：每间房、每本书各有一副洗好的牌，一天一张，翻完一轮才重新洗。同一天在哪台设备上看都一样 */
function deal(seed, book, len, round) { const p = Array.from({ length: len }, (_, i) => i); for (let i = len - 1; i > 0; i--) { const j = dice([seed, book, round, i].join('/')) % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } return p; }
function pageOn(seed, book, len, day) {
  if (len < 2) return 0; const d = Math.round(Date.parse(day) / 864e5), round = Math.floor(d / len), p = deal(seed, book, len, round);
  if (len > 2 && p[0] === deal(seed, book, len, round - 1)[len - 1]) [p[0], p[1]] = [p[1], p[0]]; return p[d - round * len];
}
const tripOf = (day, seed) => { const from = 570 + dice(day + seed) % 300; return { from, back: from + 60 + dice(seed + day) % 121 }; };
function comeHome(o, early, seed, olds) {
  const r = dice(o.day + seed + 'find') % 100, left = THINGS.filter(t => !o.have.includes(t) && (t !== 'star' || o.have.length > 5)), old = olds.filter(i => o.kind !== 'old' || String(i) !== o.ref), base = { ...o, home: 1, seen: 0, early: early ? 1 : 0 };
  if (!early && old.length && (r < 40 || !left.length && r < 60)) return { ...base, kind: 'old', ref: String(old[dice(seed + o.day + 'old') % old.length]) };
  if (!early && left.length && r < 80) { const t = left[dice(seed + o.day + 'thing') % left.length]; return { ...base, kind: 'thing', ref: t, have: [...o.have, t] }; }
  return { ...base, kind: ['story', 'joke', 'poem'][o.told % 3], ref: String(Math.floor(o.told / 3)), told: o.told + 1 };
}
/* act：look 看看该走还是该回了，go 现在就去，call 叫回来，seen 看过了。may 是不是可以自己出门，olds 七天以前的照片和便签的编号 */
function outing(o, act, day, min, seed, may, olds) {
  o = { ...newOut(), ...o };
  if (act === 'seen') return o.seen ? o : { ...o, seen: 1 };
  if (act === 'call') return o.home ? o : comeHome(o, true, seed, olds);
  if (!o.home) return day > o.day || min >= o.back ? comeHome(o, false, seed, olds) : o;
  if (day <= o.day) return o; const t = tripOf(day, seed);
  if (act === 'go') return { ...o, day, from: min, back: min + t.back - t.from, home: 0 };
  if (!may || min < t.from) return o; const gone = { ...o, day, ...t, home: 0 }; return min >= t.back ? comeHome(gone, false, seed, olds) : gone;
}
/* 会不会自己出门：搬进来的第一天先陪着，关掉了就不去 */
const mayGo = (roam, p, day) => roam !== '0' && !!p?.last && (p.total > 1 || p.last < day);
/* 照片墙最多挂几张。新的把老的换下来，换下来的收进存储柜的图片里，不删。ids：所有没拿掉的照片，旧的在前；pinned：用户自己摆过位置的；hung：现在挂着的，先挂的在前，null 是还没记过的旧房间 */
const WALL = 6;
function wallNow(ids, pinned, hung) {
  if (hung) return hung.filter(i => ids.includes(i)).slice(-WALL);
  const own = ids.filter(i => pinned.includes(i)).slice(-WALL), room = WALL - own.length, rest = room > 0 ? ids.filter(i => !pinned.includes(i)).slice(-room) : []; return [...own, ...rest].sort((a, b) => a - b);
}
function wallAdd(now, id, pinned) {
  const l = [...now.filter(i => i !== id), id]; while (l.length > WALL) { const k = l.findIndex(i => i !== id && !pinned.includes(i)); l.splice(k < 0 ? 0 : k, 1); } return l;
}
const isOld = (i, day) => !i.gone && !i.done && !i.url && i.to !== 'box' && !!i.at && i.at <= addDays(day, -7);

// 扩展包的公钥：名字 -> SPKI（base64）。只收用对应私钥签过的包；私钥从不放进项目。OLD 是早先直接交给用户的包，按内容认。
const KEYS = { 'shop-1': 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAENm1sIWfjRRLOn5g0Igx3T6dMSJ8RMLf1sHGMR8aPy45har9Ca3VfVKC06znmXPFwvdwIqVoYStVR9K+nqpIXJA==' };
const OLD = ['gift:cc580524ac6e49e8a7e87af107b0277e48bacafefcdc0c67b27c5e98a3a75a56'];
// 发布公钥：官方安装包用另一把钥匙签名。私钥由作者自己保管，从不放进项目。release-1 从 2026-12-26 起用。
const RELEASE = { 'release-1': 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEmkuI8z2Af3DGLKJ45j+xwCc7WciofQYy1cLvltqy3EOOw2SFkfuwtbZQGrBiZ0mEWJYG4Tsa8xZIJiGzEzsSdQ==' };

// Not open source: see LICENSE-CLOSED.md or LICENSES.md. Do not change this file.
// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . All rights reserved.
const T3=THREE,V3=e=>new T3.Vector3(...e),V2=e=>new T3.Vector2(...e),boxes=new Map;function boxGeo(e,o,n,l=.04){const r=[e,o,n,l].join();if(boxes.has(r))return boxes.get(r);l=Math.min(l,e/2,o/2,n/2);const c=7,d=new T3.BoxGeometry(1,1,1,c,c,c),a=d.attributes.position,m=d.attributes.normal,i=1/(2*c),s=w=>Math.sign(w)*Math.max(0,(Math.abs(w)-i)/(.5-i)),f=new T3.Vector3;for(let w=0;w<a.count;w++){const S=a.getX(w),T=a.getY(w),x=a.getZ(w);f.set(s(S),s(T),s(x)).normalize(),a.setXYZ(w,Math.sign(S)*(e/2-l)+f.x*l,Math.sign(T)*(o/2-l)+f.y*l,Math.sign(x)*(n/2-l)+f.z*l),m.setXYZ(w,f.x,f.y,f.z)}return boxes.set(r,d),d}const shapeOf=e=>{const o=new T3.Shape(e[0].map(V2));return o.holes=e[1].map(n=>new T3.Path(n.map(V2))),o},GEO={b:e=>boxGeo(...e),c:e=>new T3.CylinderGeometry(e[0],e[1],e[2],e[3],1,!!e[4]),s:e=>new T3.SphereGeometry(e[0],e[1],e[2],0,Math.PI*2,0,e[3]),t:e=>new T3.TorusGeometry(...e),k:e=>new T3.ConeGeometry(...e),p:e=>new T3.PlaneGeometry(...e),l:e=>new T3.LatheGeometry(e[0].map(V2),e[1]),u:e=>new T3.TubeGeometry(new T3.CatmullRomCurve3(e[0].map(V3),!!e[4]),e[1],e[2],e[3],!!e[4]),h:e=>new T3.ShapeGeometry(shapeOf(e)),e:e=>new T3.ExtrudeGeometry(shapeOf(e),{depth:e[2],bevelEnabled:!1})},haloTex=(()=>{const e=document.createElement("canvas");e.width=e.height=128;const o=e.getContext("2d"),n=o.createRadialGradient(64,64,0,64,64,64);return n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.4,"rgba(255,255,255,.35)"),n.addColorStop(1,"rgba(255,255,255,0)"),o.fillStyle=n,o.fillRect(0,0,128,128),new T3.CanvasTexture(e)})(),halo=(e,o,n,l,r)=>{const c=new T3.Sprite(new T3.SpriteMaterial({map:haloTex,color:e,transparent:!0,opacity:0,blending:T3.AdditiveBlending,depthWrite:!1,depthTest:!1}));return c.scale.set(o,o,1),c.position.set(n,l,r),c},texture=e=>{const o=new T3.Texture,n=new Image;return o.colorSpace=T3.SRGBColorSpace,o.anisotropy=8,n.onload=()=>{o.image=n,o.needsUpdate=!0,texture.ready?.()},n.src=e,o},KIT_LIMIT=6e6,seedOf=e=>[...e].reduce((o,n)=>Math.imul(o^n.charCodeAt(0),16777619)>>>0,2166136261);function veil(e,o){let n=seedOf(o);for(let l=0;l<e.length;l++){n=n+1831565813|0;let r=Math.imul(n^n>>>15,1|n);r=r+Math.imul(r^r>>>7,61|r)^r,e[l]^=(r^r>>>14)&255}return e}async function genuine(e,o){const n=globalThis.crypto?.subtle,l=d=>Uint8Array.from(atob(d),a=>a.charCodeAt(0)),r=n&&[...new Uint8Array(await n.digest("SHA-256",l(e.data)))].map(d=>d.toString(16).padStart(2,"0")).join("");if(n&&OLD.includes(e.id+":"+r))return e;const c=e.sig&&Object.hasOwn(KEYS,e.sig.k)&&KEYS[e.sig.k];if(!n||!c||!await n.verify({name:"ECDSA",hash:"SHA-256"},await n.importKey("spki",l(c),{name:"ECDSA",namedCurve:"P-256"},!1,["verify"]),l(e.sig.s),new TextEncoder().encode(["shijian-pack-1",e.id,e.type,e.name,e.room,r].join(`
`))))throw new Error("这个包没有我们的签名，打不开。");if(o&&e.room!=="*"&&e.room!==o)throw new Error("这个包没有我们的签名，打不开。");return e}async function openKit(e,o){return furnish(await unpack(e),o)}async function unpack(e){if(e.kit!==1)throw new Error("这个美术包的格式比房间新，先更新房间。");if(e.enc)throw new Error("这个美术包还没有解锁。");if(e.data.length>KIT_LIMIT)throw new Error("美术包太大了。");const o=veil(Uint8Array.from(atob(e.data),n=>n.charCodeAt(0)),"little-room/"+e.id);return JSON.parse(await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text())}function openBook(e,o){const n=(a,m)=>String(a??"").slice(0,m),l=a=>Array.isArray(a)?a.slice(0,5e3).filter(m=>Array.isArray(m)&&Array.isArray(m[2])&&m[2].length).map(m=>[n(m[0],200),n(m[1],200),m[2].slice(0,200).map(i=>n(i,4e3)),m[3]?n(m[3],1e3):""]):[],r=l(e.e),c=l(e.e_hant),d=c.length===r.length&&r.every((a,m)=>a[2].length===c[m][2].length);if(e.book!==1||!r.length)throw new Error("这本书打不开。");return{name:n(e.name,30),names:e.names,replaces:/^[a-z0-9-]{1,40}$/.test(e.replaces)?e.replaces:"",say:n(e.say,20),lang:e.lang==="en"?"en":"zh",e:r,...d?{hant:c}:{},added:o}}function builder(e){const o=e.tex.map(texture),n=e.mats.map(([r,c,d,a,m,i,s,f,w])=>{const S=new T3.MeshStandardMaterial({color:r,roughness:c,metalness:d,envMapIntensity:.17});return a&&(S.emissive.set(a),S.emissiveIntensity=m),i&&(S.userData.lamp=i),s<1&&(S.transparent=!0,S.opacity=s),w&&(S.depthWrite=!1),f>=0&&(S.map=o[f]),S}),l=([r,c,d,a,m,i])=>{let s;return r==="g"?s=new T3.Group:r==="H"?(s=halo(c[0],1,0,0,0),s.userData.halo=c[1]):r==="L"?(s=new T3.PointLight(c[0],0,c[2],1.6),s.userData.power=c[1]):(s=new T3.Mesh(GEO[r](c),n[d]),s.castShadow=!(m&1),s.receiveShadow=!0),m&2&&(s.userData.slot=1),m&4&&(s.name="lid"),m&8&&(s.name="hinge"),s.position.set(a[0],a[1],a[2]),a.length>3&&s.rotation.set(a[3],a[4],a[5]),a.length>6&&s.scale.set(a[6],a[7],a[8]),i&&i.forEach(f=>s.add(l(f))),s};return{node:l,tex:o}}function furnish(e,o){const n=e.pets?.[o];n&&(e={...e,parts:{...e.parts,...n.parts}});const{node:l,tex:r}=builder(e),c=Object.fromEntries(Object.entries(e.parts).map(([i,s])=>[i,l(s)])),d=Object.fromEntries(Object.entries(e.pro).map(([i,s])=>[i,s.map(l)])),a=(i,s)=>d[i][s%d[i].length].clone(),m=(i,s)=>(i.traverse(f=>{f.userData.slot&&(f.material=f.material.clone(),f.material.map=s,f.material.emissiveIntensity&&(f.material.emissiveMap=s))}),i);return e.list?{id:e.id,name:e.look.name,list:e.list,make:i=>l(e.pro[i][0])}:{...e.look,...n?{names:{...e.look.names,...n.names}}:{},pet:e.pets?o||"cat":"",titles:e.names,words:e.words,parts:c,floor:r[e.floor],view:e.view.map(i=>r[i]),rows:e.rows,deskY:e.deskY,book:(i,s,f)=>{const w=a("book",i);return w.scale.set(s/.17,f/.6,1),w},frame:(i,s)=>m(a("frame",i),s),note:(i,s)=>m(a("note",i),s),todo:i=>a("todo",i),wear:()=>a("wear",0),board:()=>a("board",0),chest:()=>a("chest",0)}}const PET_TALL=1.62,PET_WIDE=1.5,PET_DEEP=1.95;function openPet(e,o){const n=(t,h=60)=>t&&typeof t=="object"&&t.hans?{hans:String(t.hans).slice(0,h),hant:String(t.hant||t.hans).slice(0,h),en:String(t.en||t.hans).slice(0,h*2)}:null,l=(t,h)=>(Array.isArray(t)?t:[]).map(g=>n(g,h)).filter(Boolean).slice(0,40),r=(t,h=0)=>Number.isFinite(+t)?+t:h,c=Object.entries(e.nodes||{}).filter(([t])=>/^[a-z0-9]{1,20}$/i.test(t)).slice(0,80),d=n(e.names,20);if(e.pet!==1||!d||!c.length||!c.every(([,t])=>!t.at||c.some(([h])=>h===t.at)))throw new Error("这只宠物打不开。");const a=new Set(c.map(([t])=>t)),m=t=>Object.entries(t||{}).filter(([h])=>a.has(h)),i=Object.fromEntries(["sit","walk","nap","eat","joy"].map(t=>[t,m(e.poses?.[t])])),s=(e.sway||[]).filter(t=>a.has(t[0])&&t[1]>=0&&t[1]<9).slice(0,60),f=(e.eyes||[]).filter(t=>a.has(t)),w=e.trick||{},S={secs:Math.min(8,Math.max(1,r(w.secs,3))),say:n(w.say),puff:(w.puff||[]).filter(t=>a.has(t.at)).slice(0,6)},T=(w.keys||[]).filter(t=>a.has(t[0])&&t[1]>=0&&t[1]<9&&t[2]?.length).slice(0,80),x=(t,h)=>{if(h<=t[0][0])return t[0][1];for(let g=1;g<t.length;g++)if(h<t[g][0]){const j=(h-t[g-1][0])/(t[g][0]-t[g-1][0]),E=j*j*(3-2*j);return t[g-1][1]+(t[g][1]-t[g-1][1])*E}return t.at(-1)[1]},L=(e.pieces||[]).filter(t=>e.pro?.[t.id]).slice(0,12),z=builder(e);function U(){const t={},h={},g=new T3.Group,j=new T3.Group;g.add(j);for(const[v,y]of c){const A=new T3.Group,p=y.x||[];y.node&&A.add(z.node(y.node)),t[v]=A,h[v]=[0,1,2,3,4,5].map(u=>r(p[u])).concat([6,7,8].map(u=>r(p[u],1)))}for(const[v,y]of c)(y.at?t[y.at]:j).add(t[v]);const E=Object.fromEntries(c.map(([v])=>[v,[]])),V=(v,y)=>{const A={sit:y.sit,walk:y.w,nap:y.z,eat:y.eat,joy:y.joy};for(const p in E)E[p]=[...h[p]];for(const p in i)if(A[p])for(const[u,M]of i[p])for(let b=0;b<9;b++)M[b]!==void 0&&M[b]!==null&&(b<6?E[u][b]+=M[b]*A[p]:E[u][b]*=1+(M[b]-1)*A[p]);for(const[p,u,M,b,Z=0,K=0,W=""]of s){const F=W?A[W]||0:1,I=Math.sin(v*b+Z),_=(K?K>1?Math.max(0,I):Math.abs(I):I)*M*F;u<6?E[p][u]+=_:E[p][u]*=1+_}if(y.trick>=0)for(const[p,u,M]of T){const b=x(M,y.trick);u<6?E[p][u]+=b:E[p][u]*=b}for(const p of f)E[p][7]*=y.shut?.1:1;for(const p in E){const u=E[p],M=t[p];M.position.set(u[0],u[1],u[2]),M.rotation.set(u[3],u[4],u[5]),M.scale.set(Math.max(.001,u[6]),Math.max(.001,u[7]),Math.max(.001,u[8]))}};V(0,{sit:1,w:0,z:0,eat:0,joy:0,trick:-1}),g.updateMatrixWorld(!0);const Y=new T3.Box3().setFromObject(j),B=Y.getSize(new T3.Vector3),R=Math.min(PET_TALL/B.y,PET_WIDE/B.x,PET_DEEP/B.z);j.scale.setScalar(R),j.position.y=-Y.min.y*R;const H=(v,y)=>{const A=v||{},p=A.x||y;return{at:t[A.at]||j,p:[r(p[0]),r(p[1]),r(p[2])],k:r(p[3],1)}};return{root:g,pose:V,at:t,neck:H(e.neck,[0,.82,.1,1]),crown:H(e.crown,[0,1.1,0,1])}}const G=e.words||{},O=e.sounds||{},C=t=>typeof t=="string"&&t.length<2e5?t:"",D=(t,h)=>h.includes(t)?t:h[0],P=e.react||{};return{id:o,name:d,build:U,trick:S,react:{ball:D(P.ball,["pounce","fetch","trick"]),bowl:D(P.bowl,["eat","trick"]),stroke:D(P.stroke,["joy","trick"])},eg:n(G.eg,16),toy:n(G.toy,20),got:n(G.got),pat:l(G.pat),out:l(G.out,600),jokes:l(G.jokes,600),ball:e.ball?()=>z.node(e.ball):null,icon:typeof e.icon=="string"&&/^[MmLlHhVvCcSsQqTtAaZz0-9 .,-]{1,900}$/.test(e.icon)?e.icon:"",sound:C(O.purr)&&O.meow?.length?{purr:C(O.purr),meow:O.meow.map(C).filter(Boolean).slice(0,6),trick:C(O.trick)}:null,gifts:Object.fromEntries(Object.entries(e.gifts||{}).filter(([,t])=>L.some(h=>h.id===t.piece)).map(([t,h])=>[t,{name:n(h.names,30),piece:o+"/"+h.piece}])),pack:{id:o,name:e.names.hans,list:L,make:t=>z.node(e.pro[t][0])}}}

// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 自带中文书的繁体：先逐字对照，再改一字多写的地方（离上一处几个字、改成什么）。由简体原文生成，逐首核对过。
const HANT = {"map":"万萬与與专專业業丛叢东東丝絲两兩严嚴丧喪个個丰豐临臨为為丽麗举舉么麼义義乌烏乐樂乔喬习習乡鄉书書买買乱亂争爭于於亏虧云雲产產亩畝亲親亵褻亿億仆僕从從仓倉仪儀们們价價仿彷众眾优優会會伞傘传傳伤傷伦倫伫佇体體余餘佛彿侣侶侧側俦儔俨儼俭儉倾傾储儲傩儺儿兒党黨兰蘭关關兴興兹茲养養兽獸内內冈岡写寫军軍农農冯馮冲衝决決况況冻凍净淨凄淒准準凉涼减減凛凜几幾凤鳳凭憑击擊划劃刘劉则則刚剛创創别別剑劍劝勸办辦务務动動劲勁劳勞势勢匀勻区區医醫华華单單占佔卢盧卧臥卫衛却卻卷捲厅廳历歷厉厲压壓厌厭厢廂厨廚厩廄厮廝县縣参參双雙发發变變叙敘叠疊台臺叶葉叹嘆后後吕呂吗嗎听聽启啟吴吳员員呜嗚咏詠响響唤喚啭囀啮齧啸嘯团團园園围圍国國图圖圆圓圣聖场場坚堅坛壇坞塢坟墳坠墜垆壚垒壘堕墮墙牆壮壯声聲壶壺处處备備复復头頭夸誇夹夾夺奪奁奩奥奧妆妝妇婦妩嫵娄婁娇嬌娱娛婵嬋孙孫学學宁寧宝寶实實宠寵审審宪憲宫宮宽寬宾賓寝寢对對寻尋寿壽将將尔爾尘塵尝嘗尧堯尽盡层層属屬屡屢岁歲岂豈岘峴岛島岩巖岭嶺峡峽峣嶢峥崢嵘嶸巅巔币幣帅帥师師帏幃帐帳帘簾带帶帮幫帻幘并並幺么广廣庄莊庆慶庐廬应應庙廟庞龐废廢开開异異弃棄弑弒张張弥彌弹彈强強归歸当當彦彥彻徹径徑忆憶忧憂怀懷态態怅悵怆愴怜憐总總恋戀恒恆恶惡恸慟恻惻恼惱悦悅悬懸悭慳惊驚惧懼惨慘惮憚惯慣愠慍愤憤愿願慑懾懒懶戏戲战戰户戶扑撲托託执執扫掃扬揚扰擾抚撫抛拋抡掄护護报報担擔拟擬拢攏拣揀拥擁拨撥择擇挂掛挚摯挥揮损損捡撿换換捣搗据據掷擲揽攬携攜摄攝摆擺摇搖摈擯撷擷敛斂数數斋齋断斷无無旧舊时時旷曠昼晝晋晉晒曬晓曉晕暈晖暉暂暫朴樸机機杀殺杂雜权權条條来來杨楊极極枨棖枫楓栊櫳栏欄树樹栖棲样樣桡橈桥橋桨槳梦夢检檢棁梲棱稜椁槨椟櫝楼樓槛檻横橫樯檣樱櫻檐簷欢歡欧歐歼殲残殘殒殞殡殯毁毀毕畢毡氈气氣汉漢污汙汤湯沟溝没沒沧滄泄洩泪淚泻瀉泽澤洁潔洒灑浅淺浇澆浊濁测測济濟浑渾浓濃浔潯涂塗涌湧涛濤涣渙润潤涧澗涨漲渊淵渌淥渎瀆渐漸渔漁温溫游遊湾灣湿溼溅濺溆漵滚滾滞滯滟灩满滿滤濾滥濫滨濱潇瀟潜潛澜瀾灭滅灯燈灵靈炉爐点點烂爛烛燭烟煙烦煩烧燒热熱焕煥爱愛牵牽犹猶独獨狱獄猎獵猫貓献獻环環现現珑瓏珰璫琏璉琐瑣琼瓊瑶瑤画畫瘗瘞皱皺盏盞监監盖蓋盗盜盘盤眦眥着著睐睞矫矯矶磯砚硯硁硜碍礙碛磧礼禮祷禱禄祿禅禪离離种種积積称稱税稅稳穩穷窮窃竊窥窺窦竇竞競笃篤笔筆笺箋笼籠笾籩筑築筝箏筹籌简簡箓籙箧篋箪簞箫簫篑簣篱籬类類粪糞粮糧系繫纠糾纡紆红紅纣紂纤纖约約纨紈纬緯纯純纱紗纲綱纵縱纶綸纷紛纸紙纹紋线線绀紺绁紲练練组組绅紳细細织織终終绊絆绎繹经經结結绕繞绘繪给給绚絢绛絳络絡绝絕绞絞绡綃绣繡绤綌绥綏继繼绪緒续續绮綺绰綽维維绵綿绶綬绿綠缀綴缁緇缄緘缆纜缈緲缊縕缓緩缕縷缘緣缚縛缝縫缟縞缠纏缥縹缧縲缨纓缭繚缮繕罂罌网網罗羅罚罰罢罷羁羈羡羨翘翹耸聳耻恥联聯聪聰肃肅肠腸肤膚胆膽胜勝胧朧胫脛胶膠脉脈脍膾脑腦脚腳脱脫脸臉腊臘腻膩膻羶舆輿舣艤舰艦艰艱艳豔艺藝节節芜蕪芦蘆苍蒼苏蘇苹蘋荆荊荐薦荠薺荡蕩荣榮荩藎药藥莅蒞莱萊莲蓮获獲莹瑩莺鶯莼蓴萝蘿萤螢营營萦縈萧蕭萨薩葱蔥蒉蕢蒋蔣蒙濛蓝藍蓟薊蓦驀蔷薔虏虜虑慮虚虛虫蟲虬虯虽雖蚁蟻蚕蠶蛮蠻蜡蠟蝉蟬衔銜补補衬襯衮袞袅嫋袜襪见見观觀规規觅覓视視览覽觉覺觑覷觞觴触觸訚誾誉譽计計认認讦訐讨討让讓讪訕训訓议議讯訊记記讱訒讲講讳諱讴謳讵詎讷訥许許论論讼訟设設访訪证證识識诈詐诉訴词詞诏詔诔誄试試诗詩诚誠诛誅话話询詢诣詣诬誣语語误誤诱誘诲誨说說诵誦请請诸諸诺諾读讀谁誰调調谄諂谅諒谈談谊誼谋謀谌諶谏諫谓謂谙諳谢謝谣謠谤謗谦謙谩謾谪謫谮譖谯譙谱譜谲譎贝貝贞貞负負贡貢财財责責贤賢败敗账賬货貨质質贪貪贫貧贬貶贮貯贯貫贰貳贱賤贳貰贴貼贵貴费費贺賀贼賊贾賈资資赊賒赋賦赏賞赐賜赖賴赠贈赢贏赵趙趋趨跃躍践踐踌躊踪蹤车車轧軋轩軒转轉轮輪软軟轴軸轻輕轼軾载載辂輅辅輔辇輦辈輩辉輝辋輞输輸辔轡辙轍辞辭边邊辽遼达達迁遷过過迈邁运運还還这這进進远遠违違连連迟遲迩邇迹跡适適选選逊遜递遞逦邐遗遺遥遙邓鄧邮郵邹鄒邻鄰郁鬱郑鄭酱醬采採释釋鉴鑑针針钓釣钗釵钟鐘钥鑰钩鉤钱錢钻鑽钿鈿铁鐵铃鈴铅鉛铎鐸铜銅铢銖铭銘铮錚银銀铸鑄铺鋪销銷锁鎖锄鋤锐銳错錯锡錫锦錦镇鎮镜鏡长長门門闪閃闭閉问問闱闈闲閒间間闵閔闷悶闹鬧闺閨闻聞阁閣阅閱阆閬阊閶阑闌阔闊阕闋阖闔阙闕队隊阳陽阴陰阵陣阶階际際陆陸陇隴陈陳险險随隨隐隱难難雏雛雾霧霁霽霭靄靓靚静靜靥靨韦韋韩韓韫韞韬韜韵韻顶頂顷頃顺順须須顾顧顿頓颀頎颂頌颇頗颍潁频頻题題颜顏颠顛颢顥颦顰风風飏颺飐颭飒颯飕颼飘飄飙飆飞飛饥飢饧餳饩餼饪飪饭飯饮飲饯餞饰飾饱飽饶饒饷餉饿餓馀餘馁餒馆館馈饋馔饌马馬驰馳驱驅驷駟驻駐驼駝驾駕驿驛骄驕骈駢骍騂骏駿骑騎骚騷骛騖骝騮骞騫骢驄骤驟骥驥鬓鬢鱼魚鲁魯鲈鱸鲜鮮鲤鯉鳞鱗鸟鳥鸠鳩鸡雞鸢鳶鸣鳴鸥鷗鸦鴉鸪鴣鸭鴨鸯鴦鸳鴛鸾鸞鸿鴻鹂鸝鹃鵑鹅鵝鹉鵡鹊鵲鹢鷁鹤鶴鹦鸚鹧鷓鹫鷲鹭鷺鹰鷹鹳鸛麦麥黄黃齐齊齿齒龄齡龙龍龟龜","fix":{"tang":"336裡61裡83裡110係142捨17裡857占62裡106迴287裡304鬚523髮326髮7鍾513于427裡139裡99裡250瀰161余439裡29併234迴254乾224卷119蹟952裡417髮44鍾3乾2272倖238裡503余393蹟131裡570裡417鬥584乾132蹟80蹟80蹟32裡48蹟90裡181嶽21鍾182捨217髮138裡252乾","song":"547裡88裡123隻252裡23髮431盪29并231悽350裡80鞦1韆622游103裡502裡64裡70鍾201鞦1韆30后661迴944悽139髮216髮503佛390裡164裡286于346倖450裡25髮703鞦1韆74裡216髮132歎43裡183迴856鬥41裡338裡53幹172裡13幹135倖80迴164鬥234裡320裡503迴96并267裡63裡246迴309裡453裡629鞦1韆667薰97裡259裡1鞦1韆84裡147併6樑151鬆434裡433裡465裡27鬥316裡1693裡224裡46迴1572裡33裡115悽13迴36裡149裡36裡69悽51沖425悽74悽348悽113裡404余239裡32悽657万103鞦1韆2鬥1143裡39髮","lunyu":"76複1471游428于494徵13徵14徵163郁1郁201后988游989甯1688脩468云461云661穀603云909覆415嚐230樑128游3498占319穀6穀138适13盪28适608髮1560卷1349鬥579游206佛40佛293云11云1022云336游128游18游","words":"86捨409裡847裡143穫67裡963週1874裡73沖94電219裡82麵5磚158裡133謎305擰9擰47媽1媽438尷8尷60裡86丟81裡229麵1糰14擴4脹140麵74趕200碼141裝10裝191“9”301蹟7蹟130麵7裡62划61仿40文11鏽188隻3緊9緊5緊128裡6禿1禿9禿54攪2攪12攪195爺1爺2塊2錶14確232隻70裡83額276噴8噴270壞73裡153裡473爺1爺72隻84緊2領58裡352痠7痠107裡284嚇9嚇193剝11剝72緊8緊189裡311隻82窩6窩284裡265媽1媽68裡166捨158沖50菸297擠3檸7擠54塊217隻5闖1禍303鬆344電82裡230裡57麵972裡7捨513撓256燉2燉179顫147塊52縮13縮47該143嚨303兌94欽53週3儘81餅1乾6夠133痠432裡79裡4隻69裡171緻240裡58隻71級150癒251嚐1嚐135隻4兇13兇154裡77灘294麵272趕85褲72電146裡304緊1緊12緊1緊78爍202擠9擠211屜1裡7屜563鈍5麵8鈍65裡3媽1媽1罵8罵67塊205裡309勵10勵68鋼63裡78裡374隻4蝸56該24乾46顆1釦2鬆8鬆68隻4裡251縮8縮292謹187鹽65帳185債13債61領4隻65麵12裡180裡14馴7馴139壞136裡93勵298讚551壞1壞76裡265裡"}};
const hantBooks = {};
function inHant(id, b) {
  if (b?.hant && zhSide() === 'hant') return hantBooks[id] ||= { ...b, e: b.hant }; // 加进来的书自己带繁体
  if (!HANT.fix[id] || zhSide() !== 'hant') return b; if (hantBooks[id]) return hantBooks[id];
  const map = inHant.map ||= new Map(HANT.map.match(/../gu).map(x => [x[0], x[1]])).set('“', '「').set('”', '」').set('‘', '『').set('’', '』'), all = []; b.e.forEach(e => e.forEach(x => all.push(...[x].flat()))); const t = [...all.join('\n')].map(c => map.get(c) || c);
  let n = 0; for (const [, d, c] of HANT.fix[id].matchAll(/(\d+)(\D)/gu)) t[n += +d] = c; const lines = t.join('').split('\n'); let i = 0; return hantBooks[id] = { ...b, e: b.e.map(e => e.map(x => Array.isArray(x) ? x.map(() => lines[i++]) : lines[i++])) };
}

// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 声音：音乐是这里现算出来的，没有音频文件，也没有别人的曲子；猫和狗的声音来自 sounds.js。
// 手机要先点一下屏幕才能出声，所以 wake() 放在用户的第一次点按里。
function makeSound(make = () => new (globalThis.AudioContext || globalThis.webkitAudioContext)()) {
  let ctx = null, out, music, fx, verb, room, style = '', night = false, on = { music: true, fx: true }, timer = 0, at = 0, bar = 0, voice = CAT_SOUND, purrBuf = null, meows = [], purring = null, hushed = 1;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], hz = m => 440 * 2 ** ((m - 69) / 12), strings = new Map();
  /* iPhone：网页里算出来的声音默认跟着静音开关走，静音时一点也听不到。开着音乐时说明这是在放音乐，静音就关不掉它；只留叫声时照旧，不打断别的应用正在放的歌。
     光说明一声，在应用内嵌的网页里不一定管用，所以同时循环放一段空白录音，占住放音乐的通道。要在用户点按的当下、别的声音开始之前放 */
  const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1; let still = null, asked = 0, stale = false, bad = 0, got = 0, quiet = '';
  function wav(sec, f) { const r = 8000, n = Math.floor(sec * r), b = new Uint8Array(44 + n * 2), v = new DataView(b.buffer), w = (o, x) => [...x].forEach((c, i) => { b[o + i] = c.charCodeAt(0); }); w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, r, true); v.setUint32(28, r * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true); for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, f(i / r) * 32767, true); let t = ''; for (const c of b) t += String.fromCharCode(c); return 'data:audio/wav;base64,' + btoa(t); }
  function channel(away) {
    const loud = on.music && !away; try { if (navigator.audioSession) navigator.audioSession.type = loud ? 'playback' : 'ambient'; } catch (e) { quiet = String(e.name || e); }
    if (!apple) return; if (!loud) return still?.pause();
    if (!still) { still = new Audio(wav(1, () => 0)); still.loop = true; still.setAttribute('playsinline', ''); }
    if (still.paused) still.play().then(() => { quiet = 'ok'; }, e => { quiet = String(e.name || e); });
  }
  // 来过电话或从后台回来，有时怎么叫都叫不醒：点了几次还不出声，就换一个新的
  function renew() { try { ctx.close().catch(() => {}); } catch {} ctx = null; purring = null; at = 0; asked = 0; stale = false; }
  const node = (g, to) => { const n = ctx.createGain(); n.gain.value = g; n.connect(to); return n; };
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  // 前后各取一小段叠在一起，循环时听不出接头
  function loop(b) { const f = Math.floor(b.sampleRate * .35), s = Math.floor(b.sampleRate * .08), n = b.length - f - 2 * s, o = ctx.createBuffer(1, n, b.sampleRate), x = b.getChannelData(0), y = o.getChannelData(0); for (let i = 0; i < n; i++) y[i] = i < f ? x[s + i] * Math.sqrt(i / f) + x[s + n + i] * Math.sqrt(1 - i / f) : x[s + i]; return o; }
  function setup() {
    ctx = make(); const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 4; c.connect(ctx.destination); out = node(.9, c); music = node(0, out); fx = node(1, out);
    const len = Math.floor(ctx.sampleRate * 2.4), ir = ctx.createBuffer(2, len, ctx.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < len; i++) { y += ((Math.random() * 2 - 1) - y) * .45; d[i] = y * (1 - i / len) ** 3.2; } }
    verb = ctx.createConvolver(); verb.buffer = ir; verb.connect(node(.5, music)); room = node(.5, verb);
    load();
  }
  let trickBuf = null; const play = b => { if (!b || !on.fx || !ctx) return; const s = ctx.createBufferSource(); s.buffer = b; s.connect(node(.8, fx)); s.start(); };
  function load() { const v = voice, lost = () => { bad++; }; purrBuf = trickBuf = null; meows = []; bad = got = 0; if (v.trick) ctx.decodeAudioData(bytes(v.trick)).then(b => { got++; if (v === voice) trickBuf = b; }).catch(lost); ctx.decodeAudioData(bytes(v.purr)).then(b => { got++; if (v !== voice) return; purrBuf = loop(b); if (want) purr(want); }).catch(lost); v.meow.forEach((m, i) => ctx.decodeAudioData(bytes(m)).then(b => { got++; if (v === voice) meows[i] = b; }).catch(lost)); }
  /* 乐器 */
  function pluck(m) { // 拨弦：Karplus-Strong
    if (strings.has(m)) return strings.get(m); const r = ctx.sampleRate, p = r / hz(m), n = Math.floor(r * 3.2), b = ctx.createBuffer(1, n, r), d = b.getChannelData(0), N = Math.floor(p), line = new Float32Array(N); let y = 0; for (let i = 0; i < N; i++) { y += ((Math.random() * 2 - 1) - y) * .38; line[i] = y; } const q = line.reduce((a, v) => a + v, 0) / N; for (let i = 0; i < N; i++) line[i] -= q;
    for (let i = 0, k = 0, last = 0; i < n; i++) { const v = line[k]; d[i] = v * Math.min(1, i / 60) * Math.min(1, (n - i) / 4000); line[k] = (v * .56 + last * .44) * .9975; last = v; k = (k + 1) % N; } let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); for (let i = 0; i < n; i++) d[i] *= .8 / top; b.rate = N / p; strings.set(m, b); return b;
  }
  function string(m, t, g, slide) { const s = ctx.createBufferSource(), b = pluck(m), f = ctx.createBiquadFilter(), a = node(g, music); a.connect(room); f.type = 'lowpass'; f.frequency.value = 2600; s.buffer = b; s.playbackRate.value = b.rate; if (slide) { s.playbackRate.setValueAtTime(b.rate * 2 ** (-slide / 12), t); s.playbackRate.setTargetAtTime(b.rate, t + .1, .05); } s.connect(f).connect(a); s.start(t); }
  function tone(type, m, t, d, g, to, attack = .01, detune = 0) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.value = hz(m); o.detune.value = detune; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + attack); if (attack > 1) a.gain.setValueAtTime(g, t + d - attack); a.gain[attack > 1 ? 'linearRampToValueAtTime' : 'exponentialRampToValueAtTime'](attack > 1 ? 0 : .0001, t + d); o.connect(a); for (const x of to) a.connect(x); o.start(t); o.stop(t + d + .05); }
  const keys = (m, t, d, g) => { tone('sine', m, t, d, g, [music, room]); tone('sine', m + 12, t, d * .4, g * .22, [music]); tone('triangle', m, t, d * .7, g * .16, [music]); };
  const bell = (m, t, g) => { tone('sine', m, t, 3.4, g, [music, room]); tone('sine', m + 19.02, t, .9, g * .25, [room]); };
  function pad(ms, t, d, g) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .6; f.frequency.setValueAtTime(320, t); f.frequency.linearRampToValueAtTime(950, t + d * .5); f.frequency.linearRampToValueAtTime(320, t + d); f.connect(music); f.connect(room); for (const m of ms) for (const x of [-6, 6]) tone('sawtooth', m, t, d, g, [f], d * .35, x); }
  /* 三首曲子：每次写一小段，写完再接下一段。at 是下一段开始的时刻 */
  const JADE = [38, 40, 42, 45, 47, 50, 52, 54, 57, 59, 62, 64, 66, 69, 71, 74], TUNE = [[[10, 1.5], [11, .5], [12, 2]], [[13, 1], [12, .5], [11, .5], [10, 2]], [[8, 1], [10, 1], [11, 2.5]], [[12, .75], [13, .25], [14, 1], [13, 2]], [[11, 1], [10, .5], [8, .5], [7, 2.5]], [[13, 2], [15, 2]], [[10, .5], [8, .5], [9, 1], [8, 2.5]]], END = [[[9, 1], [8, 1], [10, 3]], [[11, .5], [12, .5], [11, 1], [10, 3]]];
  const WARM = [[41, 57, 60, 64, 67], [40, 55, 59, 62, 67], [38, 57, 60, 65, 69], [43, 59, 62, 65, 69], [36, 55, 59, 64, 67], [45, 55, 60, 64, 67], [38, 57, 60, 65, 69], [43, 57, 59, 65, 67]], SUN = [72, 74, 76, 79, 81, 84];
  const SKY = [[36, 55, 59, 62, 66], [41, 57, 60, 64, 67], [33, 55, 60, 64, 71], [38, 57, 61, 64, 66]], STAR = [[74, 78, 79, 83, 86], [76, 79, 81, 84, 88], [76, 79, 83, 84, 88], [73, 76, 78, 81, 85]];
  const PLAY = {
    jiangnan() { const beat = night ? 1.12 : .92, line = bar % 4 === 3 ? pick(END) : pick(TUNE); let t = at; if (bar % 2 === 0) { string(JADE[0], t, .30); string(JADE[3], t + .06, .20); } for (const [k, d] of line) { string(JADE[k], t + rnd(0, .02), rnd(.34, .44), Math.random() < .3 ? 2 : 0); if (d >= 2 && Math.random() < .5) string(JADE[k - 5], t + beat, .16); t += d * beat; } return t - at + (bar % 4 === 3 ? rnd(2.5, 4.5) : rnd(.4, 1.4)); },
    butter() { const beat = night ? .92 : .8, c = WARM[bar % 8], t = at; keys(c[0], t, 3, .17); c.slice(1).forEach((m, i) => { keys(m, t + .03 * i + rnd(0, .015), 2.8, .06); if (i % 2) keys(m, t + beat * 2.5 + .02 * i, 1.4, .04); }); if (Math.random() < .75) { let x = pick([0, .5, 1]); for (let i = 0; i < pick([2, 3, 4]); i++) { keys(pick(SUN), t + beat * x, 1.5, rnd(.05, .08)); x += pick([.5, .5, 1]); } } return beat * 4; },
    capsule() { const i = bar % 4, d = 13, t = at; pad(SKY[i], t, d + 4, .016); tone('sine', SKY[i][0], t, d + 3, .09, [music], 3); let x = rnd(1, 3); while (x < d) { const m = pick(STAR[i]), g = rnd(.03, .055); bell(m, t + x, g); if (Math.random() < .5) bell(m, t + x + .75, g * .45); x += rnd(1.6, 4.2); } return d; }
  };
  function write() { if (ctx?.state === 'interrupted' && !document.hidden) ctx.resume().catch(() => {}); if (!ctx || !on.music || ctx.state !== 'running') return; if (at < ctx.currentTime) at = ctx.currentTime + .15; while (at < ctx.currentTime + 2) { at += (PLAY[style] || PLAY.butter)(); bar++; } }
  const level = (t = .8) => { if (ctx) music.gain.setTargetAtTime(on.music ? (night ? .72 : .86) * hushed : 0, ctx.currentTime, t); };
  let want = 0;
  function purr(sec) { want = 0; if (!on.fx || !ctx) return; if (!purrBuf) { want = sec; return; } const t = ctx.currentTime; if (!purring) { const s = ctx.createBufferSource(), g = node(0, fx); s.buffer = purrBuf; s.loop = true; s.playbackRate.value = rnd(.94, 1.04); s.connect(g); s.start(); purring = { s, g }; s.onended = () => { g.disconnect(); if (purring?.s === s) purring = null; }; } const { s, g } = purring; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(.75, t, .18); g.gain.setTargetAtTime(0, t + sec, .5); s.stop(t + sec + 2.5); }
  return {
    /* 关于页里的一行，没有声音时截图给我们看：状态、时钟走没走、放音乐的通道、解码成了几个、是不是嵌在别的页面里 */
    get apple() { return apple; },
    async state() { const t = ctx?.currentTime; await new Promise(r => setTimeout(r, 400)); let top = true; try { top = globalThis.top === globalThis.self; } catch { top = false; } return [ctx ? ctx.state : 'none', ctx ? (ctx.currentTime > t ? 'clock ok' : 'clock stopped') : '', ctx ? ctx.sampleRate + ' Hz' : '', 'session ' + (navigator.audioSession ? navigator.audioSession.type + '/' + navigator.audioSession.state : 'no'), 'silent ' + (quiet || '-'), 'files ' + got + (bad ? ', failed ' + bad : ''), top ? 'top' : 'framed', (on.music ? 'music' : '') + (on.fx ? '+fx' : '')].filter(Boolean).join(' · '); },
    /* 三种出声的办法各试一声 */
    async trial(k) {
      this.wake(); const ding = (t, f = 660) => Math.sin(2 * Math.PI * f * t) * Math.exp(-3 * t) * .6;
      if (k === 2) { await new Audio(wav(1.2, t => ding(t, 880))).play(); return; } if (!ctx) setup(); if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 1500))]);
      let to = ctx.destination; if (k === 3) { const d = ctx.createMediaStreamDestination(), el = new Audio(); el.srcObject = d.stream; to = d; await el.play(); setTimeout(() => { el.pause(); el.srcObject = null; }, 2500); }
      const n = Math.floor(ctx.sampleRate * 1.2), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = ding(i / ctx.sampleRate, k === 3 ? 1100 : 660); const x = ctx.createBufferSource(); x.buffer = b; x.connect(to); x.start();
    },
    get ready() { return !!ctx && ctx.state === 'running'; }, get ctx() { return ctx; }, get cats() { return meows.filter(Boolean).length + (purrBuf ? 1 : 0); },
    wake() { try { channel(); if (ctx && (stale || asked && ctx.state !== 'running' && performance.now() - asked > 1500)) renew(); if (!ctx) { if (!on.music && !on.fx) return; setup(); level(1.5); } if (ctx.state === 'running') asked = 0; else if (!document.hidden) { asked ||= performance.now(); ctx.resume()?.catch?.(() => {}); } if (!timer) timer = setInterval(write, 600); } catch (e) { console.error(e); } },
    set(o) { const was = on.music; Object.assign(on, o); if (on.music && !was) { at = 0; stale = apple && !!ctx; } if (ctx) channel(); level(.25); if (!on.fx && purring) { try { purring.s.stop(); } catch {} purring = null; } },
    /* 专属动作的声音；没有另录的就叫两声 */
    trick() { if (trickBuf) return play(trickBuf); this.meow(); setTimeout(() => this.meow(), 420); },
    pet(v) { if (v === voice) return; voice = v; if (purring) { try { purring.s.stop(); } catch {} purring = null; } if (ctx) load(); },
    scene(s, n) { night = n; if (s !== style) { style = s; bar = 0; if (ctx) { hushed = 0; level(.25); setTimeout(() => { const old = music, v = verb; music = node(0, out); verb = ctx.createConvolver(); verb.buffer = v.buffer; verb.connect(node(.5, music)); room = node(.5, verb); old.disconnect(); at = 0; hushed = 1; level(1); }, 700); } } else level(1.5); },
    sleep(off) { if (!ctx) return; channel(off); asked = 0; (off ? ctx.suspend() : ctx.resume())?.catch?.(() => {}); },
    meow() { const b = pick(meows.filter(Boolean)); if (!b || !on.fx) return; const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rnd(.96, 1.12); s.connect(node(rnd(.7, .9), fx)); s.start(); },
    purr,
    page() { if (!ctx || !on.fx) return; const n = Math.floor(ctx.sampleRate * .34), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const x = i / n; d[i] = (Math.random() * 2 - 1) * (Math.sin(Math.PI * x) ** 2 * .5 + (x > .78 ? (1 - x) * 2.4 : 0)) * (.6 + .4 * Math.random()); } const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), t = ctx.currentTime; f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(1400, t); f.frequency.linearRampToValueAtTime(4200, t + .3); s.buffer = b; s.connect(f).connect(node(.38, fx)); s.start(); },

    drop() { if (!ctx || !on.fx) return; const t = ctx.currentTime; tone('sine', 79, t, .5, .07, [fx]); tone('sine', 84, t + .09, .7, .06, [fx]); }
  };
}

// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0（猫、狗、门和矮墙的造型除外，见 LICENSE-ART.md）
/* 这台设备画立体画面快不快：让浏览器自己说有没有显卡加速，再在一张小画布上量一次 */
function drawsSlowly() {
  const c = document.createElement('canvas'), no = { failIfMajorPerformanceCaveat: true }; c.width = c.height = 512; const g = c.getContext('webgl2', no) || c.getContext('webgl', no); if (!g) return true; const who = g.getExtension('WEBGL_debug_renderer_info'); if (who && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(g.getParameter(who.UNMASKED_RENDERER_WEBGL))) return true;
  const s = (t, x) => { const o = g.createShader(t); g.shaderSource(o, x); g.compileShader(o); return o; }, p = g.createProgram(), px = new Uint8Array(4); let best = 1e9;
  g.attachShader(p, s(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); g.attachShader(p, s(g.FRAGMENT_SHADER, 'precision highp float;void main(){vec2 q=gl_FragCoord.xy*.01;for(int i=0;i<96;i++)q=sin(q.yx*1.7+q)+q*.3;gl_FragColor=vec4(q,0.,1.);}')); g.linkProgram(p); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
  for (let i = 0; i < 4; i++) { const t = performance.now(); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); if (i) best = Math.min(best, performance.now() - t); }
  g.getExtension('WEBGL_lose_context')?.loseContext(); return best > 22;
}
const WALLS = { jiangnan: ['#cfd3cc', '#1b2724'], butter: ['#f3e3cf', '#3a2833'], capsule: ['#c9cce0', '#14163a'], nest: ['#dde3c9', '#172019'] };
async function room(api, opts = {}) {
const keep1 = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch { return ''; } }, words = [...document.body.querySelectorAll('#load,#load *,#stuck *,#menu,#menu *,#c,#open')];
if (innerHeight > innerWidth * 1.05 && innerWidth < 900) { let c; try { c = localStorage.getItem('shijian-wall'); } catch {} document.documentElement.style.setProperty('--wall', c || WALLS.jiangnan[0]); document.body.classList.add('tall'); }
const $ = i => document.getElementById(i);
/* page.html 里的字：记住简体原句，换语言时照着重写 */
const fixedWords = words.flatMap(o => [...[...o.childNodes].filter(t => t.nodeType === 3 && t.data.trim()).map(t => [t.data.trim(), v => { t.data = v; }]), ...['aria-label', 'placeholder'].filter(a => o.hasAttribute(a)).map(a => [o.getAttribute(a), v => o.setAttribute(a, v)])]);
const speak = l => { setLang(l); keep1('shijian-lang', LANG); for (const [t, put] of fixedWords) put(_(t)); $('langs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === LANG)); };
const breathe = () => new Promise(r => { const t = setTimeout(r, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); r(); })); }); speak(keep1('shijian-lang')); await breathe();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), el = (h, t) => { const o = new T3.Mesh(h, t); o.castShadow = o.receiveShadow = true; return o; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, day = () => dayOf(new Date());
const STARTER = [{ id: 1, piece: 'free/moon', on: 'cabinet', x: 4.42, y: .96, z: -3.1, turn: .5 }, { id: 2, piece: 'free/stack', on: 'table', x: 4.1, y: .66, z: 2.05, turn: .6 }, { id: 3, piece: 'free/cushion', on: '', x: .1, y: 0, z: 4, turn: .5 }, { id: 4, piece: 'free/clock', on: '', wall: 'z', x: 4.7, y: 3.62, z: 0, turn: 0 }, { id: 5, piece: 'free/cactus', on: 'ledge', x: 5, y: 1.98, z: -3.26, turn: 0 }];
let S = await api.getRoom({}); if (S.room.roomName) try { const d = new Date(); S.out = (await api.outing({ act: 'look', day: dayOf(d), min: d.getHours() * 60 + d.getMinutes() })).out; } catch (e) { console.error(e); } if (opts.seed && api.demo === true) { api.seed(opts.seed); S = await api.getRoom({}); }
const kits = KITS.map(k => ({ id: k.id, name: k.name, type: 'room', file: k })), packs = PIECES.map(k => ({ id: k.id, name: k.name, type: 'pieces', file: k })); for (const id in BOOKS) if (BOOKS[id].added) delete BOOKS[id];
speak(S.room.lang); if (S.room.tongue !== LANG) { S.room.tongue = LANG; api.setRoom({ tongue: LANG }).catch(() => {}); }
let number = '';
/* 会做管家的动物。猫和狗的写在后面，外加的从宠物包来；用到它们的地方一律问 me() */
const PETS = {}, zoo = [], me = () => PETS[kindOf()], kindOf = () => Object.hasOwn(PETS, S.room.kind) ? S.room.kind : 'cat', tx = v => v && typeof v === 'object' ? v[LANG] || v.hans : _(v || '');
async function openZoo(only) { for (const z of zoo) if (!z.done && (!only || z.id === only)) { z.done = 1; try { const p = openPet(await unpack(await fetchKit(z.id)), z.id); PETS[z.id] = p; if (p.pack.list.length) packs.push({ id: z.id, name: p.pack.name, type: 'pieces', open: p.pack, pet: 1 }); } catch (e) { console.error(e); } } }
const newKits = async () => { const got = []; try { const r = await api.listKits({}); number = r.room || ''; for (const k of r.kits) { const to = { pieces: packs, book: novels, skill: talents, room: kits, pet: zoo }[k.type] || odd; if (!to.some(x => x.id === k.id)) { to.push(k); got.push(k); } } } catch {} return got; }, novels = [], talents = [], odd = []; await newKits(); await openZoo(S.room.kind || 'cat');
/* 加进来的书在房间打开以后才慢慢读 */
async function readBooks() { for (const b of novels) if (!b.done) { b.done = 1; try { if (!BOOKS[b.id]) { BOOKS[b.id] = openBook(await unpack(await fetchKit(b.id)), b.id); settleBooks(); if (open === 'shelf') again(); } } catch (e) { console.error(e); } } }
const openPacks = async () => { for (const p of packs) if (!p.open) try { if (!p.file) p.file = await fetchKit(p.id); p.open = await openKit(p.file); } catch (e) { console.error(e); } };
const hourNight = () => { const h = new Date().getHours(); return h < 6 || h >= 18; }; let night = S.room.light === 'auto' ? hourNight() : S.room.light === 'night', n = night ? 1 : 0, K, styleId;
const heard = { music: S.room.music !== '0', fx: S.room.fx !== '0' }, snd = makeSound(opts.audio); snd.set(heard);
const nameOfPart = k => K.words?.[LANG]?.[k] || _(k === 'files' ? '存储柜' : K.names[k]), styleName = id => id === 'nest' && kindOf() !== 'cat' ? _('树上小窝') : nameIn(kits.find(k => k.id === id)) || _('风格');
const petToy = () => { const k = kindOf(), own = me().ball; wool.visible = k !== 'dog' && !own; tennis.visible = k === 'dog'; own1.clear(); if (own) own1.add(own()); }, petName = () => S.room.petName || _('管家'), L = () => S.layout?.furn && S.layout.photo && S.layout.decor ? S.layout : S.layout = { furn: {}, photo: {}, decor: STARTER.map(d => ({ ...d })), paint: '', view: 0, ...S.layout }, away = k => !!k && (L().off || []).includes(k), at = k => S.items.filter(i => i.to === k && i.up !== 0), openBox = () => at('box').filter(i => !i.done);

/* 手机上，页面四周的颜色从一开始就和墙一样，Muse 顶上那一条才接得上 */
const edge = c => { document.documentElement.style.setProperty('--wall', c); let m = document.querySelector('meta[name=theme-color]'); if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.append(m); } if (m.content !== c) { m.content = c; try { localStorage.setItem('shijian-wall', c); } catch {} } }, narrow = () => innerHeight > innerWidth * 1.05 && innerWidth < 900;
if (narrow()) { document.body.classList.add('tall'); edge((WALLS[S.room.style] || WALLS.jiangnan)[night ? 1 : 0]); }

/* ---------- 场景 ---------- */
// 省力模式：没有显卡加速，或者一直画得很慢，就少画一些、不算影子，没有动静时停笔
let lite = drawsSlowly(), stirT = 0, asleep = 0; const stir = (ms = 500) => { stirT = Math.max(stirT, performance.now() + ms); if (asleep) { clearTimeout(asleep); asleep = 0; requestAnimationFrame(loop); } }; texture.ready = () => stir();
const cv = $('c'), R = new T3.WebGLRenderer({ canvas: cv, antialias: !lite, alpha: true }); R.shadowMap.enabled = !lite; R.shadowMap.type = T3.PCFSoftShadowMap; R.toneMapping = T3.ACESFilmicToneMapping; 
const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(20, 1, 1, 120), hemi = new T3.HemisphereLight(), sun = new T3.DirectionalLight(); sun.position.set(6, 12, 9.5); sun.target.position.set(.7, 0, 1); scene.add(sun.target); sun.castShadow = true; sun.shadow.mapSize.setScalar(Math.min(screen.width, screen.height) < 700 ? 2048 : 4096); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -8.5, right: 8.5, top: 8.5, bottom: -8.5, near: 1, far: 34 });
const fill = new T3.PointLight('#ffd9b0', 0, 9, 1.6); fill.position.set(3.6, 3.6, 4.2); fill.userData.power = 14; scene.add(hemi, sun, fill);
// 反光用的环境图只在显存里，画面被系统收走又还回来时要重画一次
function shineOn() { scene.environment?.dispose(); const e = new T3.Scene(), b = (c, k, w, h, x, y, z) => { const o = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(k), side: T3.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); e.add(o); }; e.background = new T3.Color('#b9b4ae'); b('#ffffff', 5, 6, 6, 4, 8, 5); b('#fff1da', 3, 5, 7, -8, 3, 2); b('#dfeaff', 2, 8, 4, 3, 2, 9); b('#6b625c', 1, 20, 20, 0, -7, 0); scene.environment = new T3.PMREMGenerator(R).fromScene(e, .03).texture; }
shineOn();
const mat = (color, o = {}) => new T3.MeshStandardMaterial({ color, roughness: .78, envMapIntensity: .15, ...o }), grp = (...a) => { const g = new T3.Group(); g.add(...a); return g; }, put = (o, x, y, z) => { o.position.set(x, y, z); return o; }, ball = (r, m, x, y, z, a = 1, b = 1, c = 1) => { const o = put(el(new T3.SphereGeometry(r, 32, 24), m), x, y, z); o.scale.set(a, b, c); return o; };
const contact = (w, d, x, z, k = .34) => { const o = new T3.Mesh(new T3.PlaneGeometry(w, d), new T3.MeshBasicMaterial({ map: haloTex, color: 0, transparent: true, opacity: k, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(x, .012, z); return o; };
let world, things, chest, lid, lamps = [], lights = [], halos = [], sky = [], pops = [], hits = [];

/* 宠物管家：坐、走、睡三种姿势之间平滑变化 */
const SHAPES = {
  cat() {
    const fur = mat('#e8954a'), pale = mat('#fff1dc'), dark = mat('#2a1a16', { roughness: .2 }), pink = mat('#e88a84'), stripe = mat('#b9622a'), eyes = [], white = new T3.MeshBasicMaterial({ color: '#fff' });
    const body = ball(.44, fur, 0, .46, 0), belly = ball(.33, pale, 0, .44, .19, .85, 1, .8), head = new T3.Group(); head.add(ball(.46, fur, 0, 0, 0, 1.12, .92, .95), ball(.19, pale, -.11, -.13, .36, 1, .72, .6), ball(.19, pale, .11, -.13, .36, 1, .72, .6), ball(.045, pink, 0, -.055, .475, 1.3, .8, .7));
    for (const s of [-1, 1]) { const e = ball(.074, dark, s * .2, .05, .4, .9, 1.15, .6), w = ball(.024, white, .025, .03, .06); w.castShadow = false; e.add(w); eyes.push(e); const ear = put(el(new T3.ConeGeometry(.17, .3, 24), fur), s * .3, .42, 0), inn = put(el(new T3.ConeGeometry(.1, .2, 24), pink), s * .295, .4, .07); ear.rotation.z = inn.rotation.z = -s * .32; head.add(e, ear, inn, ball(.06, pink, s * .33, -.1, .33, 1, .6, .4)); }
    for (const x of [-.11, 0, .11]) { const m = put(el(boxGeo(.045, .16, .03, .015), stripe), x, .33, .29); m.rotation.x = -.75; head.add(m); }
    const tail = new T3.Group(); tail.position.set(0, .3, -.36); tail.add(el(new T3.TubeGeometry(new T3.CatmullRomCurve3([[0, 0, 0], [.32, .02, -.18], [.55, .28, -.12], [.5, .6, -.05]].map(V3)), 30, .075, 10), fur), ball(.085, pale, .5, .62, -.05));
    return { body, belly, head, eyes, legs: fourLegs(fur, pale, .105, .13), tail, ears: [], tongue: null };
  },
  // 拉布拉多幼犬：圆滚滚的奶油色，耳朵垂着，鼻子大，尾巴是直的，一高兴就吐舌头
  dog() {
    const fur = mat('#efc681'), pale = mat('#fff0d6'), gold = mat('#d79b50'), dark = mat('#2b1b15', { roughness: .18 }), pink = mat('#ee8f8a'), eyes = [], ears = [], white = new T3.MeshBasicMaterial({ color: '#fff' });
    const body = ball(.47, fur, 0, .46, 0), belly = ball(.35, pale, 0, .43, .2, .86, 1, .8), head = new T3.Group(); head.add(ball(.46, fur, 0, .02, 0, 1.08, .95, .95), ball(.245, pale, 0, -.13, .37, 1.12, .74, .82), ball(.085, dark, 0, -.035, .56, 1.3, .86, .72), ball(.02, white, .035, .005, .612));
    for (const s of [-1, 1]) {
      const e = ball(.082, dark, s * .19, .075, .395, .92, 1.15, .6), w = ball(.027, white, .026, .034, .064); w.castShadow = false; e.add(w); eyes.push(e); const brow = ball(.04, gold, s * .185, .235, .375, 1.3, .5, .5); brow.rotation.z = -s * .25;
      const ear = new T3.Group(), flap = ball(.2, gold, s * .055, -.19, .01, .66, 1.3, .4), top = ball(.15, gold, -s * .07, -.005, 0, 1.05, .52, .72); flap.rotation.z = s * .1; top.rotation.z = -s * .5; ear.add(top, flap); ear.position.set(s * .415, .275, .07); ear.rotation.set(.05, s * .4, s * .1); ear.userData.s = s; ears.push(ear); head.add(e, brow, ear, ball(.06, pink, s * .33, -.09, .325, 1, .6, .4));
    }
    const line = el(new T3.TubeGeometry(new T3.CatmullRomCurve3([[-.115, -.185, .525], [-.06, -.225, .553], [0, -.19, .568], [.06, -.225, .553], [.115, -.185, .525]].map(V3)), 24, .011, 8), dark), tongue = grp(ball(.07, pink, 0, -.06, 0, .85, 1.15, .32)); tongue.position.set(0, -.21, .535); tongue.rotation.x = -.18; head.add(line, tongue);
    const tail = new T3.Group(); tail.position.set(0, .34, -.38); tail.add(el(new T3.TubeGeometry(new T3.CatmullRomCurve3([[0, 0, 0], [0, .1, -.2], [0, .3, -.36], [0, .52, -.42]].map(V3)), 24, .075, 12), fur), ball(.078, pale, 0, .53, -.42));
    return { body, belly, head, eyes, legs: fourLegs(fur, pale, .118, .145), tail, ears, tongue };
  }
};
const fourLegs = (fur, pale, r, paw) => [[-.19, .3], [.19, .3], [-.2, -.3], [.2, -.3]].map(([x, z]) => { const g = grp(put(el(new T3.CylinderGeometry(r, r - .005, .3, 20), fur), 0, -.15, 0), ball(paw, pale, 0, -.32, .03, 1, .72, 1.2)); g.position.set(x, .42, z); return g; });
Object.assign(PETS, {
  cat: { name: '小猫', eg: '橘子', toy: '玩毛线球', got: '抓到了！', pat: ['呼噜呼噜……', '再往左边一点。', '嗯，就是这里。', '你手好暖。', '今天也辛苦了。'], sound: CAT_SOUND, react: { ball: 'pounce', bowl: 'eat', stroke: 'joy' }, trick: { secs: 4, say: '踩一踩，踩一踩……呼噜呼噜。', calm: 1 }, gifts: {} },
  dog: { name: '小狗', eg: '麦芽', toy: '玩网球', got: '接到了！', pat: ['汪汪！', '尾巴停不下来了。', '耳朵后面也要。', '你手好暖。', '今天也辛苦了。'], sound: DOG_SOUND, react: { ball: 'fetch', bowl: 'eat', stroke: 'joy' }, trick: { secs: 2.8, say: '汪汪！谁在后面？是我的尾巴！', turn: 1 }, gifts: { 10: { name: '垂耳小花盆', piece: 'love/dogpot' }, 60: { name: '垂耳扶手椅', piece: 'love/dogchair' }, 300: { name: '限定皮肤“树上小窝”' } } }
});
/* 礼物：每只动物可以有自己的样子，没写的用猫的；皮肤的名字只有猫的叫猫窝 */
const giftOf = g => me().gifts[g.at] || (g.style && kindOf() !== 'cat' ? PETS.dog.gifts[g.at] : g), giftName = g => g.soon && !PRODUCT.selling ? _('一本新书') : tx(giftOf(g).name), giftPiece = g => g.piece && (giftOf(g).piece || g.piece);
/* 代码里都叫它 cat，不管现在是猫还是狗：换宠物只换身体，位置、动作和戴着的东西都接着用 */
const cat = { g: new T3.Group(), wear: new T3.Group(), deco: new T3.Group(), kind: '', w: 0, z: 0, wT: 0, zT: 0, joy: 0, eat: 0, trick: -1, look: null }; cat.g.scale.setScalar(1.18); cat.g.userData.hit = 'cat';
function bePet(kind) {
  if (cat.kind === kind) return; cat.g.clear(); const own = PETS[kind].build?.(), fit = (o, q, c) => { o.scale.setScalar(q ? q.k : 1); o.position.set(...(q ? q.p.map((v, i) => v - c[i] * q.k) : [0, 0, 0])); }; Object.assign(cat, { kind, rig: own || null, trick: -1 }); fit(cat.deco, own?.crown, [0, 0, 0]); fit(cat.wear, own?.neck, [0, .82, .1]);
  if (own) { own.neck.at.add(cat.wear); own.crown.at.add(cat.deco); cat.g.add(own.root); return; } Object.assign(cat, SHAPES[kind]()); cat.head.add(cat.deco); cat.g.add(cat.body, cat.belly, cat.head, ...cat.legs, cat.tail, cat.wear);
}
bePet(kindOf()); cat.g.position.set(1.35, .06, 1.15); cat.g.rotation.y = .7; const shade = contact(1.7, 1.5, 0, 0, .4); scene.add(cat.g, shade);
const L3 = (a, b, k) => a + (b - a) * k, DOWN = { sit: [0, 1.12, .12], walk: [0, 1.02, .46], nap: [.05, .4, .5] }, LIE = { ...DOWN, nap: [.2, .37, .5] };
function pose(T, dt) {
  const c = cat, e = 1 - Math.exp(-dt * 7); if (c.trick >= 0) { const was = c.trick, k = PETS[c.kind].trick; c.trick += dt; for (const q of k.puff || []) if (was <= q.t && c.trick > q.t) puff(q); if (c.trick >= k.secs) c.trick = -1; } c.w += (c.wT - c.w) * e; c.z += (c.zT - c.z) * e * .5; c.joy = Math.max(0, c.joy - dt); c.eat = Math.max(0, c.eat - dt); const w = c.w, z = c.z, sit = Math.max(0, 1 - w - z), D = c.kind === 'dog' ? LIE : DOWN, mix = i => D.sit[i] * sit + D.walk[i] * w + D.nap[i] * z, br = Math.sin(T * (z > .5 ? 1.4 : 2)) * .012;
  if (c.rig) { c.rig.pose(T, { sit, w, z, joy: c.joy ? Math.min(1, c.joy * 3) : 0, eat: c.eat ? Math.min(1, c.eat * 3) : 0, trick: c.trick, shut: z > .5 || c.joy > 0 || !lite && T && T % 4.2 < .13 }); shade.position.set(c.g.position.x, .1, c.g.position.z); return; }
  const knead = c.kind === 'cat' && c.trick >= 0 ? Math.min(1, c.trick * 3, (PETS.cat.trick.secs - c.trick) * 3) : 0;
  c.body.position.set(0, .46 * sit + .52 * w + .27 * z + br * z, 0); c.body.scale.set(.92 * sit + .84 * w + 1.12 * z, 1 * sit + .78 * w + .62 * z + br, 1 * sit + 1.28 * w + 1.25 * z); c.belly.scale.setScalar(Math.max(.001, sit)); c.belly.position.y = .44;
  c.head.position.set(mix(0), mix(1) + br - (c.eat ? .42 + Math.abs(Math.sin(T * 9)) * .1 : 0), mix(2) + (c.eat ? .22 : 0)); c.head.rotation.set((c.eat ? .5 : 0) + z * .12, 0, Math.sin(T * .7) * .05 + (c.joy ? Math.sin(T * 7) * .09 : 0) + z * .16);
  c.legs.forEach((l, i) => { const back = i > 1, s = Math.sin(T * 13 + (i === 0 || i === 3 ? 0 : Math.PI)) * w; l.rotation.x = s * .55; l.scale.setScalar(Math.max(.001, back ? w : 1 - z * .99)); l.position.y = .42 + Math.max(0, s) * .04; });
  c.wear.position.set(0, -.1 * w - .5 * z, .3 * w + .3 * z); const dog = c.kind === 'dog'; if (dog && z > .01) c.legs.forEach((l, i) => { if (i < 2) { l.scale.setScalar(1); l.rotation.x = -1.45 * z; l.position.y = L3(.42, .16, z); } }); c.tail.rotation.y = Math.sin(T * (dog ? c.joy ? 15 : z > .5 ? .8 : 5 : c.joy ? 6 : 1.6)) * (dog ? c.joy ? .75 : z > .5 ? .12 : .5 : .3); c.tail.position.y = .3 + .14 * w - .1 * z; c.tail.rotation.x = dog ? -z : 0;
  c.ears.forEach(o => { o.rotation.z = o.userData.s * (.1 + Math.abs(Math.sin(T * 13)) * .22 * w + (c.joy ? Math.abs(Math.sin(T * 7)) * .2 : 0) + z * .1); }); if (c.tongue) { const out = z > .5 || c.eat ? 0 : c.joy || w > .5 ? 1 : T % 11 < 5 ? .9 : 0; c.tongue.visible = out > 0; c.tongue.scale.y = out * (1 + Math.sin(T * 14) * .12); }
  if (knead) { c.legs.forEach((l, i) => { if (i < 2) { const u = Math.max(0, Math.sin(T * 5.5 + i * Math.PI)); l.position.y += u * .13 * knead; l.rotation.x = -(.3 + u * .3) * knead; } }); c.head.position.y -= .1 * knead; c.head.position.z += .1 * knead; c.head.rotation.x = .16 * knead; c.head.rotation.z += Math.sin(T * 5.5) * .05 * knead; c.body.rotation.x = .1 * knead; } else c.body.rotation.x = 0;
  const shut = c.z > .5 || c.joy > 0 || knead > .5, bl = !lite && T && T % 4.2 < .13 ? .1 : 1; c.eyes.forEach(x => { x.scale.y = 1.15 * (shut ? dog ? .07 : .16 : bl); x.children[0].visible = !shut; }); shade.position.set(c.g.position.x, .1, c.g.position.z);
}
/* 亲密度到了，会多几样小东西 */
const gifts = new T3.Group(), wool = grp(ball(.2, mat('#e0566f'), 0, 0, 0), ...[[.5, .7], [1.4, .2], [2.2, 1.1]].map(([a, b]) => { const t = el(new T3.TorusGeometry(.2, .013, 6, 40), mat('#f28ca0')); t.rotation.set(a, b, 0); return t; })), seam = new T3.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, b = .44 * Math.sin(2 * a), v = V3([Math.cos(a) + .3 * Math.cos(3 * a), Math.sin(a) - .3 * Math.sin(3 * a), 2 * b]); return v.setLength(.197); }), true), tennis = grp(ball(.2, mat('#cfdc4a', { roughness: 1 }), 0, 0, 0), el(new T3.TubeGeometry(seam, 120, .011, 6, true), mat('#fbfbef'))), own1 = new T3.Group(), yarn = grp(wool, tennis, own1), toys = grp(gifts, yarn); yarn.position.set(2.55, .21, .35); yarn.userData.hit = 'yarn'; toys.userData = { hit: '', fix: 'toys' };
/* 能领的礼物先放在猫旁边的一个盒子里 */
const present = grp(put(el(boxGeo(.5, .36, .5, .05), mat('#e0566f')), 0, .18, 0), put(el(boxGeo(.54, .1, .54, .03), mat('#f0788c')), 0, .39, 0), put(el(boxGeo(.1, .45, .55, .02), mat('#fff1dc')), 0, .222, 0), put(el(boxGeo(.55, .45, .1, .02), mat('#fff1dc')), 0, .222, 0), ...[-1, 1].map(s => { const t = put(el(new T3.TorusGeometry(.085, .03, 10, 28), mat('#fff1dc')), s * .085, .5, 0); t.rotation.z = s * .5; return t; })); present.position.set(.35, .02, 2.75); present.rotation.y = .5; present.userData.hit = 'cat';
const scarf = (() => { const a = mat('#c8433a'), b = mat('#fff1dc'), r = put(el(new T3.TorusGeometry(.345, .1, 14, 44), a), 0, .76, .04), t = put(el(boxGeo(.17, .34, .07, .03), a), .17, .56, .42), e = put(el(boxGeo(.175, .06, .075, .02), b), .175, .43, .445); r.rotation.x = Math.PI / 2 - .12; t.rotation.set(-.22, 0, .1); e.rotation.set(-.22, 0, .1); return grp(r, t, e); })();
function dress() { cat.wear.clear(); if (K) cat.wear.add((S.pet.got || []).includes(30) ? scarf : K.wear()); if (ready(S.pet).length) scene.add(present); else present.removeFromParent(); }
let giftLv = -1;
function setGifts() {
  dress(); const lv = levelOf(S.pet.love); if (lv === giftLv) return; giftLv = lv; gifts.clear(); cat.deco.clear();
  if (lv >= 4) { const r = put(el(new T3.TorusGeometry(.52, .17, 14, 48), mat('#b98a5a')), 2.95, .17, 2.75), p = ball(.5, mat('#fff1dc'), 2.95, .12, 2.75, 1, .28, 1); r.rotation.x = Math.PI / 2; gifts.add(r, p); }
  if (lv >= 4) { const f = grp(...[0, 1, 2, 3, 4].map(i => ball(.055, mat('#ff9bb0'), Math.cos(i * 1.257) * .07, Math.sin(i * 1.257) * .07, 0, 1, 1, .5)), ball(.045, mat('#ffd34d'), 0, 0, .03)); put(f, .34, .36, .16); f.rotation.x = -.3; cat.deco.add(f); }
  if (lv >= 5) { const c = grp(put(el(new T3.CylinderGeometry(.17, .15, .08, 24, 1, true), mat('#f2c14b', { roughness: .3, metalness: .4, side: T3.DoubleSide })), 0, 0, 0), ...[0, 1, 2, 3, 4].map(i => { const k = put(el(new T3.ConeGeometry(.045, .12, 12), mat('#f2c14b', { roughness: .3, metalness: .4 })), Math.cos(i * 1.257) * .155, .09, Math.sin(i * 1.257) * .155); return k; })); put(c, 0, .47, 0); cat.deco.add(c); }
}
const bowlFood = ball(.2, mat('#a8643a'), 2.7, .15, 1.75, 1, .35, 1), bowl = grp(put(el(new T3.CylinderGeometry(.3, .24, .16, 36, 1, true), mat('#f7f3ea', { side: T3.DoubleSide, roughness: .3 })), 2.7, .1, 1.75), put(el(new T3.CylinderGeometry(.25, .25, .02, 36), mat('#e9e2d2')), 2.7, .06, 1.75), bowlFood); bowlFood.visible = false; bowl.userData.hit = 'bowl'; scene.add(bowl, contact(.95, .9, 2.7, 1.75, .3));

/* 东西的位置：只跟东西和用户的布置有关，换风格不变。家具各有一个中心点，用户挪动的是中心点 */
const wallAt = (w, u, y) => w === 'x' && Math.abs(u - DOORZ) < 1.15 && y < 3.5 ? wallAt(w, u, 3.8) : w === 'x' ? { p: [-3.93, y, u], r: [0, Math.PI / 2, 0] } : { p: [u, y, -3.43], r: [0, 0, 0] };
const PHOTO = [[3.5, -2.35], [3.5, -1.3], [3.5, -.27], [2.33, -1.3], [2.33, -.27], [2.33, -2.35]], NOTE = [3.55, 2.95, 2.35].flatMap(y => [.65, 1.25, 1.85, 2.45, 3.05].map(z => [y, z])), CHEST = [-3.32, 0, .95];
const PIV = { shelf: [2.35, -3.12], sofa: [-1.55, -2.72], desk: [-3.3, 1.35], lamp: [-3.5, -2.95], plant: [3.32, -1.52], rug: [1.35, 1.15], cabinet: [4.7, -3.12], table: [4.1, 2.1] }, HIT = { shelf: 'shelf', sofa: 'sofa', desk: 'box', lamp: 'light', cabinet: 'files' };
const furnAt = k => L().furn[k] || [...PIV[k], 0], host = k => /^d\d+$/.test(k) ? L().decor.find(d => 'd' + d.id === k) : null, stand = k => { if (PIV[k]) return [...PIV[k], ...furnAt(k)]; const h = host(k); return h ? [0, 0, h.x, h.z, h.turn] : null; };
function xf(k, [x, y, z]) { const f = stand(k); if (!f) return [x, y, z]; const [px, pz, X, Z, t] = f, dx = x - px, dz = z - pz, c = Math.cos(t), s = Math.sin(t); return [X + c * dx + s * dz, y, Z - s * dx + c * dz]; }
function unxf(k, [x, y, z]) { const f = stand(k); if (!f) return [x, y, z]; const [px, pz, X, Z, t] = f, dx = x - X, dz = z - Z, c = Math.cos(t), s = Math.sin(t); return [px + c * dx - s * dz, y, pz + s * dx + c * dz]; }
const rand = s => () => (s = (s * 16807) % 2147483647) / 2147483647, paper = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; return t; };
const pics = new Map(), texts = new Map(), blankPic = paper(8, 6, g => { g.fillStyle = '#cfd4d2'; g.fillRect(0, 0, 8, 6); });
/* 照片是整张存的，相框跟着照片的长宽变：竖的照片挂成竖框，不切到人 */
const shapeOf = src => new Promise(r => { const m = new Image(); m.onload = () => r(m.naturalWidth / m.naturalHeight || 4 / 3); m.onerror = () => r(4 / 3); m.src = src; });
async function setPic(id, src) { const e = pics.get(id) || {}; pics.set(id, Object.assign(e, { src, r: await shapeOf(src) })); e.t = texture(src); return e; }
async function picOf(id) { if (!pics.has(id)) { const e = { src: '', t: blankPic }; pics.set(id, e); let src = ''; try { src = (await api.getPhoto({ id })).src || ''; } catch { pics.delete(id); return e; } if (src) { await setPic(id, src); layThings(); } } return pics.get(id); }
const cover = (t, r, want) => { if (r > want) { t.repeat.set(want / r, 1); t.offset.set((1 - want / r) / 2, 0); } else { t.repeat.set(1, r / want); t.offset.set(0, (1 - r / want) * .6); } };
function framed(o, id) { const r = pics.get(id)?.r, t = pics.get(id)?.t; if (!r || shooting && !shooting.has(id)) return; const w = Math.min(1.8, Math.max(.66, r)), k = Math.sqrt(w * 3 / 4); o.scale.set(.9 * k, .9 / k, .9); cover(t, r, w); }
const noteTex = it => { const raw = (it.title || it.text).replace(/https?:\/\/(www\.)?/, ''), latin = !/[\u3040-\u9fff]/.test(raw), s = latin ? raw.slice(0, 60) : (it.title || it.text).replace(/https?:\/\/(www\.)?/, '').replace(/\s+/g, '').slice(0, 12), k = it.id + s; if (!texts.has(k)) texts.set(k, paper(384, 384, g => { g.scale(2, 2); g.fillStyle = ['#f8eccf', '#f6d9cc', '#dfeadb', '#dbe6ee'][it.id % 4]; g.fillRect(0, 0, 192, 192); g.fillStyle = '#2a2320'; g.font = '600 42px "Kaiti SC","KaiTi","PingFang SC","Microsoft YaHei",sans-serif'; if (latin) { g.font = '600 27px Georgia,serif'; const L = ['']; for (const w of s.split(/\s+/)) { const t = (L.at(-1) + ' ' + w).trim(); if (g.measureText(t).width > 170 && L.at(-1)) L.push(w); else L[L.length - 1] = t; } L.slice(0, 5).forEach((t, i) => g.fillText(t, 12, 42 + i * 33, 170)); } else for (let i = 0; i < s.length; i += 4) g.fillText(s.slice(i, i + 4), 10, 54 + i / 4 * 54); })); return texts.get(k); };
function spots() {
  const m = new Map(), jig = id => ((id * 7919 % 13) - 6) * .008;
  let i0 = 0; if (!away('wall')) at('wall').slice().reverse().forEach(it => { const q = L().photo[it.id]; if (q) m.set(it.id, wallAt(...q)); else if (i0 < PHOTO.length) { const [y, z] = PHOTO[i0++]; m.set(it.id, wallAt('x', z, y)); } }); const nb = at('board').slice(-NOTE.length).reverse(), few = nb.length <= 6; if (!away('board')) nb.forEach((it, i) => m.set(it.id, { p: [-3.86, ...(few ? [i < 3 ? 3.43 : 2.5, .95 + i % 3 * .92] : NOTE[i])], r: [0, Math.PI / 2, jig(it.id)], s: few ? 1.5 : 1, i }));
  if (!away('desk')) openBox().slice(-5).forEach((it, i) => m.set(it.id, { p: xf('desk', [CHEST[0] - .13 + i * .065, K.deskY + .2, CHEST[2] - .12 + (i * 7 % 5) * .06]), r: [0, Math.PI / 2 + furnAt('desk')[2], jig(it.id)], i })); return m;
}
/* 拍照时：没勾选的相框是空的，便签上只有几道线 */
const plainPic = paper(160, 120, g => { g.fillStyle = '#f3ead9'; g.fillRect(0, 0, 160, 120); g.strokeStyle = '#d9c9ac'; g.lineWidth = 2; g.strokeRect(18, 14, 124, 92); }), linesTex = paper(192, 192, g => { g.fillStyle = '#f4e8cf'; g.fillRect(0, 0, 192, 192); g.fillStyle = '#b9aa90'; for (const [y, w] of [[42, 140], [78, 120], [114, 146], [150, 84]]) g.fillRect(22, y, w, 9); });
function make(it, s) { const o = it.to === 'wall' ? K.frame(it.id, shooting && !shooting.has(it.id) ? plainPic : (pics.get(it.id) || (picOf(it.id), { t: blankPic })).t) : it.to === 'board' ? K.note(it.id, shooting ? linesTex : noteTex(it)) : K.todo(it.id), g = grp(o); o.scale.setScalar(it.to === 'box' ? .85 : it.to === 'wall' ? .9 : s.s); if (it.to === 'wall') framed(o, it.id); g.position.set(...s.p); g.rotation.set(...s.r); g.userData = { hit: it.to, id: it.id }; return g; }
function shelfBooks() { // 架上的书是固定的书目，厚薄高矮只是样子
  const g = new T3.Group(), r = rand(77); K.rows.forEach((row, k) => { let x = row.x0, i = 0; const room = row.x1 - row.x0; while (x < row.x0 + room * .82) { const w = .15 + r() * .08, h = .5 + r() * .1, o = grp(K.book(i++ + k, w, h)); o.position.set(x + w / 2, row.y + h / 2 + .005, row.z); if (r() < .12) { o.rotation.z = -.12; x += .05; } g.add(o); x += w + .014; } }); g.userData.hit = 'shelf'; return g;
}
let flying = null;
function layThings(drop) {
  if (sel && !arr) pickUp(null); things?.removeFromParent(); things = new T3.Group(); const m = spots(); let k = 0; for (const it of S.items) { const s = m.get(it.id); if (!s || flying?.it.id === it.id) continue; const o = make(it, s); things.add(o); if (drop) pops.push({ o, t: -.35 - k++ * .025, d: .4 }); }
  stir(); scene.add(things); layDecor(); collect(); mood(); hits = [world, things, decorG, cat.g, bowl]; if (!away('toys')) hits.push(toys); if (present.parent) hits.push(present); mail(); tags(); setGifts();
}
/* 用户摆的小饰品 */
const decorG = new T3.Group(); scene.add(decorG); const pieceOf = p => { const [k, id] = p.split('/'), P = packs.find(x => x.id === k)?.open; return P && P.list.some(q => q.id === id) ? P : null; };
function setDecor(o, d) { if (d.wall) { const w = wallAt(d.wall, d.wall === 'x' ? d.z : d.x, d.y); o.position.set(...w.p); o.rotation.set(...w.r); } else { o.position.set(...xf(d.on, [d.x, d.y, d.z])); o.rotation.set(0, d.turn + (stand(d.on)?.[4] || 0), 0); } }
// 0.15.3 以前落地的家具一摆出来就是斜的，转也转不正。摆出来时转到最近的正角度，位置不动
const straighten = (o, d) => { const q = Math.PI / 2, t = Math.round(d.turn / q) * q; if (d.wall || d.on || !isFloor(d) || Math.abs(d.turn - t) < .001) return; d.turn = (t + q * 4) % (q * 4); setDecor(o, d); tuck(o, d); };
function layDecor() {
  const old = new Map(decorG.children.map(o => [o.userData.decor + o.userData.piece, o])); decorG.clear(); let lit = 0;
  for (const d of L().decor) { if (away(d.on)) continue; let o = old.get(d.id + d.piece); if (!o) { const P = pieceOf(d.piece); if (!P) continue; o = grp(P.make(d.piece.split('/')[1])); o.userData = { hit: '', decor: d.id, piece: d.piece }; o.traverse(c => { if (c.isPointLight) c.userData.keep = 1; }); } o.traverse(c => { if (c.isPointLight) c.visible = lit++ < 4; }); setDecor(o, d); decorG.add(o); straighten(o, d); } if (arr) tally();
}
const walls = () => { const m = K.parts.room.children.slice(0, 2).map(o => o.material); for (const x of m) { x.userData.first ??= x.color.getHex(); x.color.set(L().paint || x.userData.first); } };
let viewId = -1; async function windowView() { const id = L().view || 0; if (!sky.length) return; const p = id && S.items.some(i => i.id === id) ? await picOf(id) : null; sky.forEach((o, i) => { let t = K.view[i]; if (p?.src) { t = p.wide ??= texture(p.src); cover(t, p.r || 4 / 3, 1.12); } o.material.map = t; o.material.color.set(p?.src && i ? '#66709e' : '#ffffff'); }); stir(); }
function collect() { lamps = []; lights = []; halos = []; scene.traverse(o => { if (o.isPointLight) lights.push(o); if (o.userData.halo) halos.push(o); if (o.material?.userData.lamp) lamps.push(o.material); }); }
/* 房间围起来：左边和里面是高墙，靠近看的人这两边是矮墙，左墙前面有一扇门，宠物从这里出门。
   外加的皮肤可以自带门和矮墙（parts.door、parts.fence），没带就照它的颜色做一套。门的原点在门洞正下方，朝 +z；名叫 leaf 的那一块会打开 */
const DOORZ = 4.4, HOUSE = { jiangnan: { wall: '#e6e2d8', cap: '#4a1d13', frame: '#4a1d13', leaf: '#6d2f1f', pane: '#f3ead2', knob: '#c9a24a', mat: '#7d8f86', look: 'lattice' }, butter: { wall: '#ecdcc0', cap: '#c08f5c', frame: '#c08f5c', leaf: '#fff3de', pane: '#bfe0ee', knob: '#d9a441', mat: '#e8604c', look: 'panel' }, capsule: { wall: '#dfe1ea', cap: '#8f96b8', frame: '#a9b0cf', leaf: '#f3f4fa', pane: '#38d6e8', knob: '#ff7a3c', mat: '#3c4270', look: 'hatch' }, nest: { wall: '#cfae82', cap: '#7a5030', frame: '#6e4526', leaf: '#a8743f', pane: '#ffe2a0', knob: '#3f2a1a', mat: '#7f9a5b', look: 'round' } };
let door = null, doorTo = 0, outside = null; const trim = () => HOUSE[K.id] || { wall: '#' + new T3.Color(K.chips[0]).lerp(new T3.Color('#fff'), .3).getHexString(), cap: K.chips[1], frame: K.chips[1], leaf: K.chips[0], pane: '#cfe6ee', knob: K.chips[2], mat: K.chips[2], look: 'panel' };
const arch = (w, h, d, up) => { const q = new T3.Shape(), r = w / 2; q.moveTo(-r, 0); q.lineTo(r, 0); q.lineTo(r, h - up); q.absellipse(0, h - up, r, up, 0, Math.PI, false); q.lineTo(-r, 0); return new T3.ExtrudeGeometry(q, { depth: d, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 28 }); };
function makeDoor(C) {
  const f = mat(C.frame, { roughness: .6 }), l = mat(C.leaf, { roughness: .6 }), v = mat(C.pane, { roughness: .35 }), k = mat(C.knob, { roughness: .3, metalness: .35 }), g = new T3.Group(), leaf = new T3.Group(), b = (w, h, d, m, x, y, z, r = .02) => put(el(boxGeo(w, h, d, r), m), x, y, z), out = new T3.MeshBasicMaterial({ color: '#fff' }); outside = out; leaf.name = 'leaf';
  const round = C.look === 'round', hatch = C.look === 'hatch'; g.add(put(new T3.Mesh(round ? new T3.ShapeGeometry(arch(1.3, 2.72, .01, .65).parameters.shapes, 28) : new T3.PlaneGeometry(1.36, 2.8), out), 0, round ? .02 : 1.42, .025));
  if (round) { const o = arch(1.62, 2.92, .1, .81).parameters.shapes, q = arch(1.3, 2.74, .1, .65).parameters.shapes; o.holes.push(new T3.Path(q.getPoints(28))); g.add(put(el(new T3.ExtrudeGeometry(o, { depth: .14, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, curveSegments: 28 }), f), 0, 0, 0)); }
  else g.add(b(.15, 2.98, .18, f, -.74, 1.49, .07, hatch ? .06 : .02), b(.15, 2.98, .18, f, .74, 1.49, .07, hatch ? .06 : .02), b(1.63, .17, .19, f, 0, 2.93, .07, hatch ? .06 : .02));
  const add = (...a) => leaf.add(...a);
  if (round) { add(put(el(arch(1.28, 2.71, .06, .64), l), 0, .01, .04)); for (const x of [-.4, 0, .4]) add(b(.02, x ? 2.3 : 2.62, .02, f, x, x ? 1.17 : 1.33, .125, .008)); const w = put(el(new T3.CylinderGeometry(.27, .27, .04, 36), v), 0, 1.95, .125), t = put(el(new T3.TorusGeometry(.28, .04, 12, 40), f), 0, 1.95, .14); w.rotation.x = Math.PI / 2; add(w, t, b(.03, .54, .03, f, 0, 1.95, .15, .008), b(.54, .03, .03, f, 0, 1.95, .15, .008), b(.62, .07, .03, k, -.3, .55, .13, .01), b(.62, .07, .03, k, -.3, 1.4, .13, .01)); }
  else if (hatch) { add(b(1.36, 2.82, .08, l, 0, 1.42, .08, .05), b(1.02, .05, .03, mat(C.frame), 0, 1.15, .13, .015), b(1.02, .05, .03, mat(C.frame), 0, .5, .13, .015), b(.62, .9, .04, mat(C.frame), 0, 2, .12, .16), b(.5, .78, .05, new T3.MeshStandardMaterial({ color: C.pane, emissive: C.pane, emissiveIntensity: .35, roughness: .2 }), 0, 2, .13, .14)); }
  else if (C.look === 'lattice') { for (const s of [-1, 1]) { add(b(.66, 2.82, .06, l, s * .34, 1.42, .08), b(.5, 1.45, .03, v, s * .34, 1.95, .105, .008), b(.48, .72, .03, mat(C.frame, { roughness: .6 }), s * .34, .55, .11, .02), b(.34, .56, .03, l, s * .34, .55, .125, .02)); for (const x of [-.125, 0, .125]) add(b(.018, 1.45, .03, f, s * .34 + x, 1.95, .125, .006)); for (const y of [1.42, 1.68, 1.95, 2.22, 2.48]) add(b(.5, .018, .03, f, s * .34, y, .125, .006)); const t = put(el(new T3.TorusGeometry(.055, .012, 8, 28), k), s * .09, 1.08, .135); add(t, ball(.028, k, s * .09, 1.135, .135)); } }
  else { add(b(1.36, 2.82, .08, l, 0, 1.42, .08)); for (const x of [-.31, .31]) add(b(.48, 1.05, .03, v, x, 2.06, .115, .03), b(.48, .95, .03, mat(C.leaf, { roughness: .75 }), x, .78, .125, .05), b(.4, .86, .03, mat(C.wall, { roughness: .75 }), x, .78, .132, .05)); add(b(1.1, .03, .04, l, 0, 2.06, .13, .01)); }
  if (C.look !== 'lattice') add(ball(.07, k, .5, 1.36, .2), b(.03, .03, .1, k, .5, 1.36, .15, .01)); const hinge = new T3.Group(); hinge.name = 'hinge'; hinge.position.x = hatch ? 0 : -.68; leaf.position.x = hatch ? 0 : .68; hinge.userData.slide = hatch; hinge.add(leaf); g.add(hinge);
  const plate = put(el(boxGeo(.52, .2, .04, .04), k), 0, round ? 3.1 : 3.16, .05); g.add(plate, b(1.35, .03, .72, mat(C.mat, { roughness: 1 }), 0, .02, .62, .05)); return g;
}
function fence(C) { const w = mat(C.wall), c = mat(C.cap, { roughness: .6 }), b = (a, h, d, m, x, y, z) => put(el(boxGeo(a, h, d, .03), m), x, y, z), g = grp(b(.18, .92, 9.25, w, 5.59, .44, 1.01), b(9.75, .92, .18, w, .8, .44, 5.59), b(.28, .1, 9.35, c, 5.59, .93, 1.01), b(9.85, .1, .28, c, .8, .93, 5.59), b(.16, 4.82, 9.2, w, -4.09, 2.1, 1.01), b(9.85, 4.82, .16, w, .72, 2.1, -3.9), b(.2, .08, 9.62, c, -4.09, 4.53, .82), b(9.75, .08, .5, c, .72, 4.53, -3.74)); g.children.slice(4).forEach(o => { o.castShadow = false; }); return g; }
function house() { const C = trim(), P = K.parts, g = grp(P.fence || fence(C)); door = P.door || makeDoor(C); door.position.set(-3.99, 0, DOORZ); door.rotation.y = Math.PI / 2; g.add(door); g.userData.hit = ''; door.userData.hit = 'door'; return g; }
function swing(dt) { const c = cat.g.position; doorTo = trans && cat.g.visible && Math.abs(c.z - DOORZ) < .7 && c.x < (trans === 'go' ? -2.3 : -3.1) ? 1 : 0; if (trans === 'back' && c.x > -2.6) trans = ''; const h = door?.getObjectByName('hinge'); if (!h) return; const u = h.userData; u.k = (u.k || 0) + (doorTo - (u.k || 0)) * (calm ? 1 : 1 - Math.exp(-dt * 6)); if (u.slide) h.position.z = -.06 * u.k, h.position.x = -1.2 * u.k; else h.rotation.y = -1.75 * u.k; }
/* 房间外面是一片干净的颜色，手机上铺满整个屏幕 */
const air = () => WALLS[K.id]?.[night ? 1 : 0] || '#' + new T3.Color(K.css[night ? 'night' : 'day'][0]).lerp(new T3.Color(K.css[night ? 'night' : 'day'][2]), night ? 0 : .5).getHexString();
let furn = {}, fixed = {}; const setFurn = () => { for (const k in furn) { const [x, z, t] = furnAt(k); furn[k].position.set(x, 0, z); furn[k].rotation.y = t; } for (const [k, o] of Object.entries({ ...furn, ...fixed })) { if (away(k)) o.removeFromParent(); else if (o.parent !== world) world.add(o); } if (away('toys')) toys.removeFromParent(); else scene.add(toys); };
// 墙角、墙根压一点暗，房间才有深度
const edgeTex = paper(8, 64, g => { const l = g.createLinearGradient(0, 0, 0, 64); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = l; g.fillRect(0, 0, 8, 64); });
const shadeWalls = () => [[9.5, .75, 1.35, -3.495, 0, 0, 0], [9, -3.995, 1.35, 1, 0, Math.PI / 2, 0], [9.5, .75, .013, -2.85, -Math.PI / 2, 0, Math.PI], [9, -3.35, .013, 1, -Math.PI / 2, 0, -Math.PI / 2]].map(([w, x, y, z, a, b, c], i) => { const h = i < 2 ? 2.7 : 1.3, o = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ map: edgeTex, color: 0, transparent: true, opacity: i < 2 ? .13 : .22, depthWrite: false })); o.rotation.set(a, b, c); o.position.set(x, y, z); return o; });
const opened = new Map();
async function fetchKit(id) { let s = '', i = 0, r; do { r = await api.readKit({ id, part: i++ }); s += r.part || ''; } while (i < r.parts); return genuine(JSON.parse(s), number); }
async function kit(id) { const kind = kindOf(); if (opened.get(id)?.pet && opened.get(id).pet !== kind) opened.delete(id); if (!opened.has(id)) { const k = kits.find(x => x.id === id) || kits[0]; if (opened.has(k.id)) return opened.get(k.id); if (!k.file) k.file = await fetchKit(k.id); const o = await openKit(k.file, kind); o.id = k.id; opened.set(k.id, o); k.names = o.titles; return o; } return opened.get(id); }
async function furnishRoom(id, first) {
  let next; try { next = await kit(id); } catch (e) { stuck1 = id; say(_(e.message || '这套风格打不开。')); if (K) return; id = kits[0].id; next = await kit(id); }
  if (!next?.parts) { id = kits[0].id; next = await kit(id); } if (next.id !== id) { id = next.id; if (first) setTimeout(() => say(_('原来那套风格的文件不见了，先换成自带的。'), 8000), 9000); }
  K = next; styleId = id; document.body.dataset.style = OWN.includes(id) ? id : 'other'; if (world) scene.remove(world); world = new T3.Group(); const P = K.parts, fl = el(new T3.PlaneGeometry(9.5, 9), new T3.MeshStandardMaterial({ map: K.floor, roughness: .7 })); fl.rotation.x = -Math.PI / 2; fl.position.set(.75, .004, 1); fl.castShadow = false; fl.userData.hit = '';
  const slab = put(el(boxGeo(9.7, .3, 9.2, .03), mat(trim().cap)), .75, -.17, 1); sky = K.view.map((t, k) => put(new T3.Mesh(new T3.PlaneGeometry(3.3, 2.95), new T3.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })), -1.55, 2.62, -3.74 + k * .01));
  const board = put(K.board(), -3.92, 2.95, 1.85); board.rotation.y = Math.PI / 2; board.userData.hit = 'board'; chest = put(K.chest(), CHEST[0], K.deskY, CHEST[2]); chest.rotation.y = Math.PI / 2; lid = null; chest.traverse(o => { if (o.name === 'lid') lid = o; }); if (lid) lid.rotation.x = -1.15;
  const F = { shelf: [P.shelf, shelfBooks(), contact(3.4, 1.4, 2.35, -3)], sofa: [P.sofa, contact(3.8, 1.9, -1.55, -2.7)], desk: [P.desk, chest, contact(1.9, 3.4, -3.3, 1.35), contact(1.1, 1.1, -2.32, 1.35, .28)], lamp: [P.lamp, contact(1, 1, -3.5, -2.95)], plant: [P.plant, contact(1.2, 1.2, PIV.plant[0], PIV.plant[1])], rug: [P.rug], cabinet: [P.cabinet, contact(1.9, 1.1, 4.7, -3.05)], table: [P.table, contact(1.5, 1.5, 4.1, 2.1, .28)] };
  furn = {}; Object.entries(F).forEach(([k, g], i) => { const n = grp(...g), w = grp(n); n.position.set(-PIV[k][0], 0, -PIV[k][1]); w.userData = { hit: HIT[k] || '', furn: k }; furn[k] = w; if (!first) pops.push({ o: w, t: -i * .045, d: .5, y: 1 }); }); P.room.userData.hit = P.ledge.userData.hit = ''; P.ledge.userData.on = P.ledge.userData.fix = 'ledge'; board.userData.fix = 'board'; fixed = { board, ledge: P.ledge }; P.ring.userData.hit = 'light';
  setFurn(); world.add(P.room, P.ring, fl, slab, house(), ...sky, ...shadeWalls()); walls(); windowView(); scene.add(world); layThings(!first); ui();
}
const mixC = (a, b, t) => new T3.Color(a).lerp(new T3.Color(b), t);
function mood() {
  if (!K) return; const L = K.light; hemi.color = mixC(L.sky, L.nsky, n); hemi.groundColor = mixC(L.ground, L.nground, n); hemi.intensity = 1.8 - n * 1.0; sun.color = mixC(L.sun, L.moon, n); sun.intensity = 2.5 - n * 1.95; R.toneMappingExposure = 1.12 + n * .08;
  lamps.forEach(m => m.emissiveIntensity = m.userData.lamp * (.12 + n * .95)); lights.forEach(l => l.intensity = l.userData.power * n); halos.forEach(h => h.material.opacity = h.userData.halo * n); sky[1].material.opacity = n; outside?.color.lerpColors(new T3.Color('#eef6fa'), new T3.Color('#1c2644'), n);
}

/* ---------- 界面 ---------- */
function ui() {
  const c = K.css[night ? 'night' : 'day'], d = document.documentElement.style, F = { jiangnan: ['"LR-kai"', '"Kaiti SC","STKaiti","KaiTi",serif'], butter: ['"LR-round"', '"Yuanti SC","PingFang SC","Microsoft YaHei",sans-serif'], capsule: ['"LR-tech"', '"PingFang SC","Microsoft YaHei",sans-serif'] }, f = k => F[k] || ['', 'system-ui,sans-serif'];
  edge(air()); ['--bg', '--ink', '--card', '--hot'].forEach((k, i) => d.setProperty(k, c[i])); const fam = f(styleId); d.setProperty('--head', [fam[0], fam[1]].filter(Boolean).join()); d.setProperty('--user', fam[1]); d.setProperty('--poem', styleId === 'jiangnan' ? '"Kaiti SC","STKaiti","KaiTi","Songti SC",serif' : '"Songti SC","Noto Serif SC","SimSun",serif');
  $('light').innerHTML = icon(night ? SUN : MOON, 18) + (night ? _('到白天') : _('到夜晚')); $('music').setAttribute('aria-checked', heard.music); $('fx').setAttribute('aria-checked', heard.fx); $('title').textContent = S.room.roomName || _('小房间'); $('sub').innerHTML = (opts.sub ? esc(_(opts.sub)) + ' · ' : '') + `<button class="plain" data-k="about">${esc(brand())} · ${esc(PRODUCT.by)}</button>`;
  $('skin').innerHTML = `<i>${chipsOf(styleId)}</i>${esc(styleName(styleId))}`; $('skin').setAttribute('aria-label', _('换风格，现在是{0}', styleName(styleId))); const go = (k, name, n, ic = k) => `<button data-k="${k}"${away(HOME[k]) ? ' class="kept"' : ''}><span>${icon(ICONS[ic] || (me().icon ? `<path d="${me().icon}"/>` : ICONS.cat), 24)}</span><em>${esc(name)}</em>${n ? `<b aria-label="${_('{0} 件没办', n)}">${n}</b>` : ''}</button>`; $('places').innerHTML = Object.keys(SPOT).map(k => { return go(k, nameOfPart(k), k === 'box' ? openBox().length : 0); }).join('') + go('cat', petName(), 0, kindOf()); snd.scene(OWN.includes(styleId) ? styleId : 'butter', night);
  $('styles').innerHTML = kits.filter(k => earned(S.pet, k.id)).map(k => `<button id="st-${esc(k.id)}" data-k="${esc(k.id)}" aria-pressed="${k.id === styleId}" style="--f:${esc(f(k.id).filter(Boolean).join())}"><i>${chipsOf(k.id)}</i>${esc(nameIn(k))}</button>`).join(''); tags();
}
const icon = (d, w) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" aria-hidden="true">${d}</svg>`, MOON = '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>', SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>';
const ICONS = { 'files': '<path d="M4 4h16v16H4ZM4 12h16M10 8h4M10 16h4"/>', 'shelf': '<path d="M4 4h16v16H4ZM4 12h16M8 4v8M12 4v8M11 12v8M15.5 12l1.5 8"/>', 'wall': '<path d="M4 6h16v13H4Z"/><path d="m4 16 5-5 4 4 2.5-2.5L20 17M9 3l3 3 3-3"/>', 'board': '<path d="M5 4h14v10l-5 6H5Z"/><path d="M14 20v-6h5M8.5 8.5h7M8.5 12h4"/>', 'box': '<path d="M4 10h16v9H4ZM4 10l2.5-5h11L20 10"/><path d="m9 14.5 2 2 4-4"/>', 'cat': '<path d="M5 19V5l4 3.2h6L19 5v14q-7 3.5-14 0Z"/><path d="M9 13v.6M15 13v.6M11 16.4l1 .8 1-.8"/>', 'dog': '<path d="M7.5 5.500q4.500-2 9 0 1.500 1 1.500 5v2.500q0 6.500-6 6.500t-6-6.500v-2.500q0-4 1.500-5Z"/><path d="M7.500 5.500q-4 .5-4.500 7 .5 2.500 3 1.500M16.500 5.500q4 .5 4.500 7-.5 2.500-3 1.500M9.500 10.500v.6M14.500 10.500v.6M10.800 14h2.400L12 15.300Z"/>' };
const chipsOf = id => (opened.get(id)?.chips || CHIPS[id] || []).map(x => `<b style="background:${esc(x)}"></b>`).join('');
const CHIPS = { jiangnan: ['#f1eee4', '#5a2f22', '#7fa79b'], butter: ['#ffd9a0', '#e8604c', '#2f6fb5'], capsule: ['#dfe3f5', '#ff7a3c', '#38d6e8'] };
const HOME = { shelf: 'shelf', wall: 'wall', board: 'board', box: 'desk', files: 'cabinet' };
const SPOT = { shelf: () => xf('shelf', [2.35, 3.95, -2.8]), wall: () => [-4.1, 4.75, -1.3], board: () => [-4.1, 4.75, 1.9], box: () => xf('desk', [-2.95, .95, .95]), files: () => xf('cabinet', [4.7, .62, -2.8]) };
function tags() { if (!K) return; const c = { box: openBox().length }; $('tags').innerHTML = Object.keys(SPOT).filter(k => !away(HOME[k])).map(k => `<button class="tag" id="tag-${k}" data-k="${k}">${esc(nameOfPart(k))}${c[k] ? `<b aria-label="${_('{0} 件没办', c[k])}">${c[k]}</b>` : ''}</button>`).join('') + `<button class="tag" id="tag-cat" data-k="cat">${esc(petName())}</button>`; place(); }
const brand = () => LANG === 'en' ? PRODUCT.en : `${_(PRODUCT.zh)} · ${PRODUCT.en}`;
let sayT = 0; const say = (t, ms = 5200) => { $('say').textContent = t; $('say').hidden = false; sayT = performance.now() + ms; stir(); };
/* 声音检查平时不显示，帮用户查问题时，在“关于”里连点版本号五下才出现 */
let taps = 0, heardAs = ''; let origin = null; const askOrigin = async () => { if (origin || !api.origin) return; try { origin = await api.origin({}); if (open === 'about') again(); } catch (e) { console.error(e); } };
let list = false, saved = false, more = false, act1 = '', peek = false;
/* 书架按界面语言摆：英文界面先放两本英文书，中文界面照旧。别的语言里读过一半的书不会不见 */
const ZH = ['tang', 'song', 'lunyu', 'words'], EN = ['aesop', 'sonnets'], SHORT = { tang: '唐诗', song: '宋词', lunyu: '论语', words: '英语单词', aesop: '伊索寓言', sonnets: '十四行诗' }, full = id => Object.keys(BOOKS).find(k => BOOKS[k].replaces === id), hidden = id => !!full(id), begun = id => !!S.books[id] || favs().some(f => f.startsWith(id + '-'));
const shelf = () => [...(LANG === 'en' ? [...EN, 'tang', 'song', 'lunyu', ...(begun('words') ? ['words'] : [])] : [...ZH, ...EN.filter(begun)]), ...Object.keys(BOOKS).filter(k => BOOKS[k].added)].filter(id => !hidden(id));
const titleOf = id => SHORT[id] ? _(SHORT[id]) : nameIn(BOOKS[id]).replace(/（.*）/, ''), bookIn = id => inHant(id, BOOKS[id]);
/* 买了全本：选本读到哪里、收藏了哪几则，照标题带过去 */
const placeOf = (id, D) => ({ n: pageOn(S.seed || '', id, BOOKS[id].e.length, D), read: S.books[id]?.last === D });
function settleBooks() { for (const id in BOOKS) { const old = BOOKS[id].replaces; if (!old || !BOOKS[old]) continue; for (const f of favs().filter(f => f.startsWith(old + '-'))) { const j = BOOKS[id].e.findIndex(x => x[0] === BOOKS[old].e[+f.slice(old.length + 1)]?.[0]), to = id + '-' + j; if (j < 0) continue; S.favs = [...favs().filter(x => x !== f && x !== to), to]; api.setFav({ key: to, on: true }).then(() => api.setFav({ key: f, on: false })).catch(() => {}); } } }
const WHY = { used: '这个码已经在别的房间用过了。', unknown: '没有这个码，再对一遍。', refunded: '这个码已经退款，不能用了。', wait: '试得太多次了，一小时后再来。', void: '这个码已经作废，不能用了。', over: '这份礼物已经领完，或过了领取的日子。', later: '东西还没有放好，码没有用掉，晚点再试。', bad: '取回来的东西打不开，没有放进房间。' };
const favs = () => S.favs || (S.favs = []);
let picked = new Set(), shot = '', file = null, shape = 'tall', shooting = null, open = '', book = '', page = null, undo = null;
const btn = (a, t, x = '', c = '') => `<button class="act ${c}" data-a="${a}" ${x}>${t}</button>`;
/* 要跟 Muse 说的一句话，旁边就是复制 */
const canSend = () => !!file && !!navigator.canShare?.({ files: [file] });
const told = (a, b) => `<p>${_(a)}</p><p class="say"><q>${esc(_(b))}</q>${btn('copy', _('复制'))}</p>`;
function panel(k, keep) {
  if (sel) pickUp(null); if (k === 'files' ? keep && fileOn?.url : fileOn) { if (k === 'files') return; closeFile(); } if (k === 'files' && !keep && open !== 'files') { fsort = fq = ''; readFiles(); }
  const P = $('panel'), top = P.scrollTop, D = day(); if (!keep) { page = null; more = false; taps = 0; if (k !== open) undo = null; }  if (k === 'cat' && isOut()) k = 'out'; open = k; let h = ''; const rows = at(k).slice().reverse(), un = undo ? `<p class="sheet">${_('拿掉了一件。')}${btn('undo', _('放回来'))}</p>` : '';
  if (k === 'shelf') {
    if (!shelf().includes(book)) book = shelf()[0]; const B = bookIn(book), now = placeOf(book, D), n = B.e.length, i = ((page ?? now.n) % n + n) % n, e = B.e[i], key = book + '-' + i, talk = S.talks[key], cn = book !== 'words', long = (B.added || B.lang === 'en') && e[2].some(x => x.length > (B.lang === 'en' ? 70 : 34)), today = i === now.n % n, mine = favs().includes(key),  kept = [...new Set([...shelf(), ...Object.keys(BOOKS)])].filter(b => !hidden(b)).flatMap(b => favs().filter(f => f.startsWith(b + '-')).map(f => [b, +f.slice(b.length + 1)])).filter(([b, j]) => BOOKS[b].e[j]);
    h = `<h2 class="hide">${_('书架')}</h2><div class="tabs">${shelf().map(id => `<button data-a="book" data-k="${id}" aria-pressed="${!list && id === book}">${esc(titleOf(id))}</button>`).join('')}<button data-a="kept" aria-pressed="${list}">${_('收藏')}${kept.length ? ' ' + kept.length : ''}</button></div>`;
    if (list) h += kept.length ? `<ul>${kept.map(([b, j]) => `<li><button class="line" data-a="see" data-k="${b}" data-n="${j}"><strong>${esc(bookIn(b).e[j][0])}</strong><small>${esc(titleOf(b))}${b === 'tang' || b === 'song' ? ' · ' + esc(bookIn(b).e[j][1]) : ''}</small></button></li>`).join('')}</ul>` : `<p>${_('还没有收藏。读到喜欢的，点卡片上的心。')}</p>`;
    else {
      const poem = x => `<p class="verse" lang="${TAG[zhSide()]}">${esc(x).replace(/[^，。？！；、：,.;?!]+[，。？！；、：,.;?!]*[”’』」]*/g, '<span>$&</span>')}</p>`;
      const body = book === 'words' ? `<h3 class="word" lang="en">${esc(e[0])}</h3><p class="who">${esc(e[1])}</p><p>${esc(e[3])}</p><hr><p lang="en" class="eg">${esc(e[2][0])}</p><p>${esc(e[2][1])}</p>` : B.lang === 'en' ? `<h3 lang="en">${esc(e[0])}</h3><p class="who" lang="en">${esc(e[1])}</p><div class="eng${long ? '' : ' line'}" lang="en">${e[2].map(x => `<p>${esc(x)}</p>`).join('')}</div>` : book === 'lunyu' || long ? `<h3>${esc(e[0])}</h3>${B.added ? `<p class="who">${esc(e[1])}</p>` : ''}<div class="prose" lang="${TAG[zhSide()]}">${e[2].map(x => `<p>${esc(x)}</p>`).join('')}</div>` : `<h3>${esc(e[0])}</h3><p class="who">${esc(e[1])}</p>${e[2].map(poem).join('')}`;
      h += `<div class="book"><button class="flip" data-a="prev" aria-label="${_('上一则')}">‹</button><article class="leaf" id="leaf" data-n="${i}"><p class="mark">${today ? _('今天这一则') : _('第 {0} 则', i + 1)}</p>${body}${cn && e[3] ? `<p class="gloss">${esc(e[3])}</p>` : ''}${talk?.text ? `<p class="gloss"><b>${esc(_('{0}说', petName()))}</b>${esc(talk.text)}</p>` : ''}</article><button class="flip" data-a="next" aria-label="${_('下一则')}">›</button></div>`;
      h += `<div class="under">${btn('fav', mine ? _('♥ 已收藏') : _('♡ 收藏'), `data-k="${key}" aria-pressed="${mine}"`)}${talk?.text ? '' : btn('talk', talk?.busy ? _('在想…') : _('讲一讲'), `data-k="${key}" ${talk?.busy ? 'disabled' : ''}`)}${today ? btn('read', now.read ? _('今天读过了') : _('读完了'), now.read ? 'disabled' : '', 'big') : btn('today', _('回到今天'), '', 'big')}${''}</div><p class="foot"><small>${_('{0} / {1}，左右滑动翻页', i + 1, n)}</small></p>${''}`; 
    } 
  }
  if (k === 'box') {
    const T = openBox().slice().sort((a, b) => (a.due || '9').localeCompare(b.due || '9')), G = [[_('已经过了'), i => i.due && i.due.slice(0, 10) < D], [_('今天'), i => i.due.startsWith(D)], [_('接下来'), i => i.due.slice(0, 10) > D], [_('没写日子'), i => !i.due]], done = rows.filter(i => i.done).slice(0, 5);
    h = `<h2>${esc(nameOfPart('box'))}</h2><form id="add"><input id="what" aria-label="${_('要办的事')}" placeholder="${_('要办的事，比如 跟小林吃饭')}" maxlength="200"><div class="two"><input id="when" type="date" aria-label="${_('日期')}" value="${D}"><input id="time" type="time" aria-label="${_('时间')}"></div><button class="act big">${_('放进盒子')}</button>${btn('paper', _('拍账单或请帖'), 'type="button"')}</form>${un}`;
    if (!cal.on && S.room.calask !== '1') h += `<section class="room1 calhint"><p>${_('要不要把手机日历接进来，和待办排在一起？只读，不会改你的日历，每次读会用一点 Muse 额度。')}</p>${btn('cal-on', _('好'), '', 'big')}${btn('cal-hint', _('先不用'))}</section>`;
    T.push(...calItems(D)); T.sort((a, b) => (a.due || '9').localeCompare(b.due || '9')); h += G.map(([t, f], g) => { const r = T.filter(f); return r.length ? `<h3 class="${g ? '' : 'late'}">${t}</h3><ul>${r.map(i => i.cal ? calRow(i, D) : `<li><strong>${esc(i.title || i.text)}</strong><small>${esc(dueText(i.due, D, LANG))}</small>${i.note ? `<small>${esc(i.note)}</small>` : ''}${i.help ? `<p class="sheet">${esc(i.help)}</p>` : ''}${papers.has(i.id) ? `<img class="paper" alt="${esc(i.title || i.text)}" src="${papers.get(i.id)}">` : ''}${i.pic ? btn('seepaper', papers.has(i.id) ? _('收起照片') : _('看照片'), `data-i="${i.id}"`) : ''}${btn('done', _('办完了'), `data-i="${i.id}"`)}${i.busy ? btn('', esc(_('{0}在办…', petName())), 'disabled') : i.help ? '' : btn('help', esc(_('交给{0}', petName())), `data-i="${i.id}"`)}${btn('del', _('拿掉'), `data-i="${i.id}"`)}</li>`).join('')}</ul>` : ''; }).join('') || `<p>${_('盒子是空的。')}</p>`;
    if (done.length) h += `<h3>${_('办完的')}</h3><ul>${done.map(i => `<li>${esc(i.title || i.text)} ${btn('undone', _('还没办完'), `data-i="${i.id}"`)}</li>`).join('')}</ul>`;
  }
  if (k === 'box') { h += letterPart() + remindPart() + calPart(); freshCal(); }
  if (k === 'board') h = `<h2>${esc(nameOfPart('board'))}</h2><form id="stick"><input id="line" aria-label="${_('写一张便签')}" placeholder="${_('今天的一句话')}" maxlength="500"><button class="act big">${_('贴上去')}</button></form>${un}<ul>${rows.map(i => `<li>${i.title ? `<strong>${esc(i.title)}</strong><br>` : ''}${i.url ? `<a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.url.slice(0, 60))}</a>` : esc(i.text)}${i.note ? `<p class="sheet">${esc(i.note)}</p>` : ''}<small>${esc(i.at)}</small>${btn('box', _('改放待办'), `data-i="${i.id}"`)}${btn('del', _('拿掉'), `data-i="${i.id}"`)}</li>`).join('') || `<li>${_('还没有便签。')}</li>`}</ul>`;
  if (k === 'wall') h = `<h2>${esc(nameOfPart('wall'))}</h2>${btn('photo', _('挂照片'), '', 'big')}${btn('oldpics', _('存储柜里的照片'))}${un}<p class="sheet">${_('墙上最多 6 张，新的会把老的换进存储柜，一张都不会丢。一次可以选好几张。')}</p><ul>${rows.map(i => `<li><button class="pic" data-a="pic" data-i="${i.id}"><img alt="${esc(i.title || i.text || _('照片'))}" src="${esc(pics.get(i.id)?.src || '')}"></button>${esc(i.title || i.text)} ${btn('shelve', _('收进存储柜'), `data-i="${i.id}"`)}${btn('view', L().view === i.id ? _('窗外换回来') : _('放到窗外'), `data-i="${i.id}"`)}${btn('del', _('拿掉'), `data-i="${i.id}"`)}</li>`).join('') || `<li>${_('墙还空着。')}</li>`}</ul>`;
  if (k === 'shot') h = `<h2>${_('给房间拍照')}</h2>${shot ? `<img id="shot" alt="${_('房间的照片')}" src="${shot}">` : `<p class="sheet">${_('正在拍…')}</p>`}<div class="tabs shape">${[['tall', _('竖版')], ['square', _('方形')]].map(([v, t]) => btn('shape', t, `data-k="${v}" aria-pressed="${shape === v}"`)).join('')}</div>${shot && canSend() ? btn('share', _('保存或分享'), '', 'big') : ''}${shot && (!canSend() || matchMedia('(hover:hover)').matches) ? `<a class="act big" download="room.jpg" href="${shot}">${_('下载')}</a>` : ''}<p class="sheet">${_('相框默认是空的，勾选的照片才会出现。便签上的字不会拍进去。')}</p>${at('wall').length ? `<h3>${_('要出现的照片')}</h3>` : ''}<ul class="picks">${at('wall').slice().reverse().map(i => `<li><label class="check"><input type="checkbox" data-v="${i.id}" ${picked.has(i.id) ? 'checked' : ''}><img alt="${esc(i.title || i.text || _('照片'))}" src="${esc(pics.get(i.id)?.src || '')}"></label></li>`).join('')}</ul>`;
  if (k === 'cat') {
    const p = S.pet, t = p.day === D ? p : {}, st = streakNow(p, D), next = GIFTS.find(g => p.love < g.at), from = GIFTS.filter(g => p.love >= g.at).at(-1)?.at || 0, got = g => (p.got || []).includes(g.at), can = ready(p);
    const once = (a, name, done) => `<button class="act ${t[a] ? 'did' : 'big'}" data-a="${a}" ${a === 'feed' && t.feed ? 'disabled' : ''}>${t[a] ? done : name}<small>${t[a] ? _('今天已加 1') : '+1'}</small></button>`;
    h = `<h2>${_('亲密度')} ${p.love}<small>${_(LEVELS[levelOf(p.love)][1])}</small></h2><div class="bar"><i style="width:${next ? Math.max(2, Math.round((p.love - from) / (next.at - from) * 100)) : 100}%"></i></div><p>${next ? _('再加 {0} 分，送你{1}{2}。', next.at - p.love, giftName(next), next.soon ? _('（还在准备）') : '') : _('礼物都到齐了。')}${st ? ' ' + _('连续打卡 {0} 天。', st) : ''}</p>`;
    h += (letterNew() ? btn('go', _('拆开今天的信'), 'data-k="letter"', 'big gift') : '') + (newsLies() ? btn('go', _('看看我叼来的信'), 'data-k="news"', 'big gift') : '') + can.map(g => btn('claim', _('打开礼物：{0}', giftName(g)), `data-k="${g.at}"`, 'big gift')).join('') + `<div class="three">${once('pat', _('摸摸头'), _('再摸摸'))}${once('feed', _('喂食'), _('吃饱了'))}${once('play', tx(me().toy), _('再玩一次'))}</div>${skillRow()}${S.out?.day === D ? S.out.kind ? btn('go', _('再看一次它带回来的'), 'data-k="find"') : '' : minNow() < 1260 ? btn('sendout', _('让它出去走走')) : ''}<div class="two">${btn('names', _('改名字'), 'data-k="name"')}${btn('names', _('换一只宠物'), 'data-k="pet"')}</div>${btn('tour', _('带我看一圈'))}${btn('more', more ? _('收起') : _('礼物、办好的事和设置'), `aria-expanded="${more}"`)}`;
    if (more) h += `<h3>${_('礼物')}</h3><ul class="gifts">${GIFTS.map(g => `<li><b>${g.at}</b><span>${giftName(g)}</span><small>${got(g) ? _('已领') : g.soon ? _('还在准备') : p.love >= g.at ? _('可以领了') : _('还差 {0}', g.at - p.love)}</small></li>`).join('')}</ul>` + Object.keys(HOME).filter(w => away(HOME[w])).map(w => btn('go', esc(_('储物间里的{0}', nameOfPart(w))), `data-k="${w}"`)).join('') + `<h3>${esc(_('{0}办好的事', petName()))}</h3><ul>${S.log.slice(0, 8).map(l => `<li>${esc(l.text)}<small>${esc(l.at)}</small></li>`).join('') || `<li>${_('还没有。把一件待办交给它试试。')}</li>`}</ul><h3>${_('设置')}</h3><label class="check"><input type="checkbox" id="auto" ${S.room.auto === '1' ? 'checked' : ''}>${_('新东西让 Muse 再看一眼，会用一点额度')}</label><label class="check"><input type="checkbox" id="roam" ${S.room.roam === '0' ? '' : 'checked'}>${_('每天自己出去走走，一天一次')}</label>${btn('shoot', _('给房间拍照'))}${api.demo === true ? '' : btn('backup', _('备份和还原'), `aria-expanded="${saved}"`)}${saved ? `<div class="sheet">${told('跟你的 Muse 说这一句。它会把名字、亲密度、布置、便签、待办和照片存成一个文件交给你：', '备份我的房间')}${told('想换回来的时候，把文件给它，说：', '用这个文件还原我的房间')}</div>` : ''}${api.demo === true ? btn('wipe', _('清空小样，重新开始')) : ''}${btn('go', _('关于拾间和版权'), 'data-k="about"')}`;
  }
  if (k === 'out') h = `<h2>${esc(_('{0}出门了', petName()))}</h2><p>${noteSays()}</p><p><small>${_('叫一声，它马上就回来。')}</small></p>${btn('callhome', _('叫它回来'), '', 'big')}`;
  if (k === 'find') { h = findPage(); if (S.out && !S.out.seen) { S.out.seen = 1; stepOut('seen'); } }
  if (k === 'letter') { h = letterPage(); sawLetter(); } if (k === 'news') h = newsPage(); if (k === 'paper') h = paperPage(); if (k === 'files') h = filesPage(); if (k === 'skills') h = skillsPage(); if (k === 'skill') h = skillPage();
  if (k === 'prize') h = prizePage(); if (k === 'pic') h = picPage();
  if (k === 'nocode') h = noCodePage();
  if (k === 'called') h = `<h2>${_('空间的名字')}</h2>` + told('房间里已经改好了。Muse 空间列表里的名字，房间自己改不了。想一起改，就把这句话发给你的 Muse：', _('把我的“{0}”小房间所在的空间，显示名称改成“{1}”，只改名称，别的都不动。', LANG === 'en' ? PRODUCT.en : _(PRODUCT.zh), S.room.roomName)) + btn('keep-name', _('先不用'));
  if (k === 'about') h = `<h2>${_('关于')}</h2><p>${esc(brand())} <span id="ver">${esc(PRODUCT.version)}</span>${origin ? `<br><small>${origin.state === 'original' ? _('官方原版，和发布时一模一样。') : origin.state === 'changed' ? _('这间房的程序改过 {0} 个文件，照常能用。', origin.files.length) : origin.state === 'unsigned' ? _('这份程序没有官方签名。') : ''}</small>` : ''}</p><p>© ${PRODUCT.year} ${esc(PRODUCT.owner)}<br><a href="${esc(PRODUCT.link)}/" target="_blank" rel="noopener">${esc(PRODUCT.link)}/</a></p><p class="say"><span>Created by ${esc(PRODUCT.maker)} · <q><a href="${esc(PRODUCT.makerLink)}" target="_blank" rel="noopener">${esc(PRODUCT.makerLink)}</a></q></span> ${btn('copy', _('复制'))}</p><p class="sheet">${_('免费安装，核心开源。房间的基本程序用 Apache 2.0 授权，名称和标志不在授权里；读取扩展包和验证签名的部分，还有全部美术不开源，可以免费用，不能修改后转发，也不能拿去卖。请保留这一页的版权信息。')}</p><p><small>${_('画面不对劲的时候点一下，东西不会少。')}</small></p>${btn('reload', _('重新打开房间'))}${number ? `<p>${_('房间编号')}</p><p class="say"><q>${esc(number)}</q> ${btn('copy', _('复制'))}</p><p><small>${PRODUCT.selling ? _('编号是随机的，不含你的资料。买过的东西跟着它走，找客服时会用到。') : _('编号是随机的，不含你的资料。')}</small></p>` : ''}${api.demo === true || !PRODUCT.shop && origin?.state !== 'changed' ? '' : `<p>${_('兑换码')}</p><p><small>${_('房间免费。手上有兑换码的，可以在这里输入。只有这时房间才会连到 {0}，送出兑换码和房间编号，取回你的东西。', PRODUCT.shop.replace('https://', ''))}</small><br>${btn('tocode', _('输入兑换码'))}</p>`}${newsPart()}${taps < 5 ? '' : `${api.demo === true ? '' : `<p>${btn('news-try', _('试看新版本的信'))}</p>`}<p>${_('声音')}<br><small id="heard">${esc(heardAs)}</small></p><p><small>${_('听不到声音时，依次点这三个，看哪一个响。把结果和这一页的截图告诉帮你装的人。')}</small><br>${[1, 2, 3].map(i => btn('ding', _('试声 {0}', i), `data-k="${i}"`)).join(' ')}</p>`}<p><small>${_('猫的声音：Kerzoven，CC0；狗的声音：Brandon Morris，CC0。立体画面：three.js，MIT。诗文整理自 chinese-poetry，MIT。标题用字：霞鹜文楷等，OFL。由 Muse 驱动，非官方，与 Meta 无关。')}</small></p>`;
  const keepV = keep ? [...P.querySelectorAll('input[type=text],input:not([type]),input[type=date],input[type=time]')].map(i => [i.id, i.value]) : [], foc = document.activeElement?.id; if (k === 'about') { askOrigin(); if (!heardAs) snd.state().then(x => { heardAs = x; const o = $('heard'); if (o) o.textContent = x; }); } P.innerHTML = `<button id="x" aria-label="${_('关上')}">×</button>${h}`; P.hidden = false; P.dataset.k = k; document.body.classList.add('sheet-up'); menu(false); if (!keep && tall) lookAt(k); P.scrollTop = keep ? top : 0; { const t = P.querySelector('.tabs'), on = t?.querySelector('[aria-pressed=true]'); if (on) t.scrollLeft = on.offsetLeft - t.offsetLeft - (t.clientWidth - on.offsetWidth) / 2; } for (const [i, v] of keepV) if ($(i)) $(i).value = v; if (keep && foc && P.contains($(foc))) $(foc).focus();
}
/* ---------- 日历：用户打开后，由 Muse 在后台读，这里只拿最近一次的结果来看，不会让人等 ---------- */
let cal = { on: 0, at: 0, busy: 0, events: [], source: '', trouble: '' };
const readCal = async () => { try { cal = await api.readCalendar({}); if (cal.busy) wake(); } catch (e) { console.error(e); } };
const freshCal = async () => { if (cal.on && !cal.busy && Date.now() - cal.at > CAL.every && !cal.trouble) try { cal = await api.refreshCalendar({ day: day() }); if (cal.busy) { wake(); again(); } } catch (e) { console.error(e); } };
// 跨好几天的，已经开始了就排在今天；过去的不出现
const calItems = D => cal.events.filter(e => (e.end || e.start).slice(0, 10) >= D).map(e => ({ cal: 1, title: e.title, place: e.place, start: e.start, end: e.end, due: e.start.slice(0, 10) < D ? D : e.start }));
const calRow = (e, D) => { const last = e.end.slice(0, 10), days = last > e.start.slice(0, 10); return `<li class="cal"><strong>${esc(e.title || _('没有标题'))}</strong><small>${esc(dueText(e.start, D, LANG))}${days ? ' – ' + esc(dueText(last, D, LANG)) : e.end.length > 10 ? '–' + esc(e.end.slice(11)) : ''}${e.place ? ' · ' + esc(e.place) : ''}</small><em>${_('来自日历')}</em></li>`; };
const calPart = () => `<section class="room1 calset"><header><b>${_('手机日历')}</b>${cal.on ? '' : btn('cal-on', _('接上日历'))}</header>${cal.on ? `<p>${cal.busy ? _('正在请 Muse 读日历，十几秒到一两分钟，不用等。') : cal.trouble ? _('这次没有读到，先看手机日历有没有连到 Muse。') : _('{0} 读过，接下来 {1} 天有 {2} 件。', new Date(cal.at).toLocaleString(TAG[LANG], { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }), CAL.days, calItems(day()).length)}</p>${!cal.busy && cal.trouble ? `<small>${esc(cal.trouble)}</small>` : ''}${cal.busy ? '' : btn('cal-now', _('再读一次'))}${btn('cal-off', _('不接了，清掉'))}` : `<p>${_('接上后，你的 Muse 会读接下来 {0} 天的日历，和待办排在一起。只读，不会改你的日历。内容只存在这间房里，拍照和备份都不带。每读一次会用一点 Muse 额度，一天最多自动读三次。', CAL.days)}</p>`}</section>`;
const calAsked = () => { if (S.room.calask === '1') return; S.room.calask = '1'; api.setRoom({ calask: '1' }).catch(() => {}); };
async function calClick(a, b) {
  if (a === 'hint') { calAsked(); again(); return say(_('好。以后想接，在待办盒最下面。'), 4000); }
  b.disabled = true; const r = await tell(a === 'now' ? api.refreshCalendar({ day: day(), now: true }) : api.setCalendar({ on: a === 'on' ? 1 : 0, day: day() })); b.disabled = false; if (!r) return;
  if (a === 'on') calAsked(); cal = r; if (cal.busy) wake(); again(); if (a === 'off') say(_('日历收起来了，读过的内容也清掉了。'), 4000);
}
/* ---------- 拍下来就记住：先读给人看，改好了、点了才放进盒子 ---------- */
const papers = new Map(); let sheet = null;
async function shrink(f, side, most) { const b = await createImageBitmap(f), k = Math.min(1, side / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); b.close(); let q = .85, s; do { s = c.toDataURL('image/jpeg', q); q -= .12; } while (s.length > most && q > .2); return s.length > most ? shrink(f, side * .75, most) : s; }
async function snapIn(f) {
  if (!f) return; const p = sheet = { busy: true }; panel('paper'); let big; try { big = await shrink(f, 1800, 2.6e6); p.photo = await shrink(f, 1100, 14e4); } catch { sheet = null; panel('box'); return say(_('这张照片打不开，换一张试试。')); }
  if (sheet !== p) return; panel('paper', true); let r = { ok: false }; try { r = await api.readPaper({ photo: big, day: day() }); } catch (e) { console.error(e); } if (sheet !== p) return; Object.assign(p, { busy: false, ...r }); if (open === 'paper') panel('paper');
}
function paperPage() {
  const p = sheet || {}; return `<h2>${_('记下来')}</h2>${p.photo ? `<img class="paper" alt="${_('照片')}" src="${p.photo}">` : ''}${p.busy ? `<p class="sheet">${_('正在请 Muse 看照片，几秒钟就好。')}</p>` : `<p class="sheet">${p.ok ? _('我读到的是这些，请对照照片看一眼，不对就改。') : _('没有读出来，请自己填一下。')}</p><form id="keep"><label for="kt">${_('是什么')}</label><input id="kt" maxlength="200" value="${esc(p.title)}"><div class="two"><span><label for="kd">${_('日期')}</label><input id="kd" type="date" value="${esc((p.due || '').slice(0, 10))}"></span><span><label for="kc">${_('时间')}</label><input id="kc" type="time" value="${esc((p.due || '').slice(11))}"></span></div><label for="ka">${_('金额')}</label><input id="ka" maxlength="40" value="${esc(p.amount)}"><label for="kp">${_('地点')}</label><input id="kp" maxlength="80" value="${esc(p.place)}"><button class="act big">${_('放进盒子')}</button>${btn('nopaper', _('不要了'), 'type="button"')}<p><small>${_('照片会和这件事一起留在房间里，备份也会带上。不想留下的号码，请先遮住再拍。')}</small></p></form>`}`;
}
async function keepPaper() {
  const t = $('kt').value.trim(), p = sheet; if (!t) return $('kt').focus(); const d = $('kd').value, b = $('keep').querySelector('.big'); b.disabled = true;
  const r = await tell(api.keepPaper({ title: t, due: d ? d + ($('kc').value ? ' ' + $('kc').value : '') : '', note: [$('ka').value.trim(), $('kp').value.trim()].filter(Boolean).join(' · '), photo: p.photo, day: day() })); if (!r) { b.disabled = false; return; }
  sheet = null; shut(); S.items.push(r.item); carry(r.item, null, wordsFor(r.item));
}
/* ---------- 手机提醒：由用户在 Muse 里定一个每天的时间，到点来问 phoneNote。房间自己不建定时 ---------- */
const remindAsk = () => _('请每天 {0} 调用“{1}”这个空间的 phoneNote，不带参数。如果 send 是 true，就把 text 原样发成手机通知；如果是 false，就什么都不发。', S.room.remindAt || '08:00', S.room.roomName);
const remindPart = () => { const on = S.room.remind === '1'; return `<section class="room1 calset"><header><b>${_('手机提醒')}</b>${on ? '' : btn('remind-on', _('打开'))}</header>${on ? `<p>${S.room.reminded ? _('上次来看：{0}。', dueText(S.room.reminded, day(), LANG)) : _('还差一步：把下面这句话发给你的 Muse，只要一次。')}</p><label class="field">${_('每天几点')}<input id="remindat" type="time" value="${esc(S.room.remindAt || '08:00')}"></label><p class="say"><q>${esc(remindAsk())}</q> ${btn('copy', _('复制'))}</p>${S.room.reminded ? `<p><small>${_('改了时间，要再发一次给 Muse。')}</small></p>` : ''}${btn('remind-off', _('关掉'))}` : `<p>${_('每天看一眼盒子，今天、明天和三天后要办的事，还有昨天没办的，发到手机上。没有事就不打扰。锁屏上会看到事情的名字。')}</p>`}</section>`; };
/* ---------- 早上一封信：默认关着。房间自己拼出来，不用 Muse 额度；每天五点后第一次来，信在门口 ---------- */
const letterOn = () => PRODUCT.letter && S.room.letter === '1', letterNew = () => letterOn() && !!S.room.roomName && S.room.letterSeen !== day() && new Date().getHours() >= 5;
const envelope = grp(put(el(boxGeo(.66, .03, .44, .012), mat('#f6ecd6')), 0, .015, 0), ...[-1, 1].map(s => { const t = put(el(boxGeo(.39, .008, .02, .004), mat('#cdb98f')), s * .16, .034, -.1); t.rotation.y = s * .56; return t; }), put(el(new T3.CylinderGeometry(.06, .06, .02, 24), mat('#b23a2e')), 0, .04, .0)); envelope.scale.setScalar(1.25); envelope.position.set(-2.95, .02, DOORZ - .1); envelope.rotation.y = 1.15; envelope.userData.hit = 'letter';
/* 新版本的信：每周最多看一次有没有新版本，只读不送。读回来的字只拿来显示；请 Muse 更新的那句话写死在这里。
   有新版本时，宠物叼着信坐在门口等；点它，它走过来把信放下，信展开。没人理就把信留在门口自己玩去，一周后再叼一次。
   newsSeen 记着“版本|下次什么时候再叼来|信收走了没有” */
let news = { at: 0, state: '', version: '', say: {} }, looking = 0, bring = '', copied = 0; const newsHere = () => newer(news.version, PRODUCT.version), newsNew = () => newsHere() && (news.sample || S.room.news !== '0' && !!S.room.roomName);
const newsMark = () => { const [v, next, gone] = String(news.sample ? news.mark || '' : S.room.newsSeen || '').split('|'); return v === news.version ? { next: +next || 0, gone: gone === '1' } : { next: 0, gone: false }; }, newsDue = () => newsNew() && Date.now() >= newsMark().next, newsLies = () => newsNew() && !newsMark().gone;
const markNews = gone => { const m = `${news.version}|${Date.now() + 7 * 864e5}|${gone ? 1 : 0}`; if (news.sample) news.mark = m; else { S.room.newsSeen = m; api.setRoom({ newsSeen: m }).catch(() => {}); } };
const bulletin = envelope.clone(); bulletin.traverse(o => { if (o.geometry?.type === 'CylinderGeometry') o.material = mat('#2f7d6b'); }); bulletin.userData.hit = 'news';
/* 信在嘴里、在它面前，还是在门口 */
function letterAt() {
  if (bring) { const m = cat.rig ? cat.g : cat.head; if (bulletin.parent === m) return; m.add(bulletin); bulletin.userData.hit = 'cat'; bulletin.scale.setScalar(.95); bulletin.position.set(...(cat.rig ? [0, .75, .8] : cat.kind === 'dog' ? [0, -.27, .66] : [0, -.2, .56])); bulletin.rotation.set(Math.PI / 2 - .25, 0, 0); return; }
  bulletin.userData.hit = 'news'; if (bulletin.parent !== scene) scene.add(bulletin); bulletin.scale.setScalar(1.25); if (bulletin.userData.by) { bulletin.position.set(...bulletin.userData.by); bulletin.rotation.set(0, .75, 0); } else { bulletin.position.set(-2.2, .02, DOORZ - .25); bulletin.rotation.set(0, .55, 0); }
}
const atDoor = () => [letterNew() ? -1.75 : -2.45, DOORZ - (letterNew() ? .5 : .25)];
/* here：房间刚打开，它已经坐在门口了 */
function bringNews(here) {
  if (isOut() || trans || flying || open || arr) { mail(); return false; } markNews(false); const [x, z] = atDoor(), hold1 = () => { bring = 'wait'; mail(); }, hi = () => { snd.meow(); say(_('有你的一封信！点我，我拿给你。'), 9000); }; bulletin.userData.by = null;
  if (here) { cat.g.position.set(x, .02, z); cat.g.rotation.y = cat.look = FACE(); acts = []; act = null; hold1(); hi(); } acts = []; act = null; cat.zT = 0; if (!here) acts.push(...walk(x, z, 1.9)); acts.push({ ...wait(45, () => { hold1(); cat.look = FACE(); if (!here) hi(); }), news: 1 }); stir(3000); return true;
}
/* 点了它：走到面前，放下，信展开 */
function giveNews() { bring = 'give'; const q = freeAt(1.9, 3.3) ? [1.9, 3.3] : [1.3, 2.6]; say(_('来了来了！'), 2500); acts = []; act = null; cat.joy = 0; acts.push(...walk(...q, 2.4).map(a => ({ ...a, news: 1 })), { ...wait(.6, () => { cat.look = FACE(); }), news: 1, then: () => { const p = cat.g.position, a = cat.g.rotation.y; bulletin.userData.by = [p.x + Math.sin(a) * .95, .05, p.z + Math.cos(a) * .95]; bring = ''; mail(); cat.joy = 1.6; hearts(4); snd.drop(); rest = 6; acts.push({ ...wait(.7), then: () => { if (!open && !arr) panel('news'); } }); } }); stir(1500); }
/* 它去做别的事了（没人理，或者用户叫它玩），信就留在门口 */
function newsStep() { if (bring && !act?.news && !acts.some(a => a.news)) { bring = ''; bulletin.userData.by = null; mail(); if ($('say').textContent === _('有你的一封信！点我，我拿给你。')) sayT = 0; } else if (bring) letterAt(); }
const freshNews = async here => { if (api.demo === true || !PRODUCT.home || !S.room.roomName) return false; try { let n; const p = api.checkNews({}); if (here) { p.then(n => { news = n; }, () => {}); await Promise.race([p, new Promise(r => setTimeout(r, 900))]); return false; } n = await p; if (news.sample || bring) return false; news = n; mail(); if (open === 'about') again(); if (newsDue()) bringNews(); } catch (e) { console.error(e); } };
const newsWords = () => LANG === 'en' ? PRODUCT.en : _(PRODUCT.zh), newsPage = () => { const say1 = news.say?.[LANG]?.length ? news.say[LANG] : news.say?.hans || []; return `<h2>${esc(_('{0}叼来的信', petName()))}</h2>` + (copied ? (copied === 1 ? told('这句话复制好了。贴给你的 Muse，它就会在这间房里换上：', newsLine()) : told('把这句话发给你的 Muse，它就会在这间房里换上：', newsLine())) + `<p>${_('换好以后，我在家等你。')}</p>` + btn('keep-name', _('知道了'), '', 'big') : `<p>${_('我今天出门，听说家里可以添新东西了。')}</p>${say1.length ? `<ul class="news">${say1.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}<p>${_('要不要一起换上？你的照片、便签和我，都还在。')}</p><p>${btn('news-yes', _('好，换上'), '', 'big')}${btn('news-later', _('过几天再说'))}</p><p><small>${_('{0}新版本 {1}，这间房现在是 {2}。不换也照常能用。', esc(newsWords()), esc(news.version), esc(PRODUCT.version))}</small></p>`); };
const newsLine = () => _('从这个链接更新我的“{0}”小房间：{1} 。在原来的空间里更新，房间里的东西都不要动。', newsWords(), PRODUCT.home);
/* 更新完第一次打开：高兴一下，道谢，带你看一样新东西。新东西写在 name.js 的 fresh */
const LOOKS = { door: () => atDoor(), shelf: () => near2('shelf'), desk: () => near2('box'), wall: () => near2('wall') }, near2 = k => { const p = LOOK[k](); return [clampX(p[0] + .9), clampZ(p[2] + .9)]; };
function thanks(sample) { if (!sample) { S.room.ver = PRODUCT.version; api.setRoom({ ver: PRODUCT.version }).catch(() => {}); } snd.meow(); cat.joy = 2.6; hearts(9); say(_('换好了，谢谢你！'), 3400); queue({ ...wait(2.8, () => { cat.look = FACE(); }), then: () => { say(_(PRODUCT.fresh.say), 9000); acts.push(...walk(...LOOKS[PRODUCT.fresh.at](), 1.8), wait(5, () => { cat.look = FACE(); cat.joy = 1.2; })); } }); stir(3000); }
const justUpdated = () => api.demo !== true && !!S.room.roomName && S.room.ver !== PRODUCT.version && (!S.room.ver || newer(PRODUCT.version, S.room.ver)) && !isOut();
const sampleNews = { at: 0, state: '', version: '999.0', sample: 1, say: { hans: ['小猫小狗学会了一个新动作。', '书架上多了一本书。', '（这是一封试看的信，现在还没有新版本。）'], hant: ['小貓小狗學會了一個新動作。', '書架上多了一本書。', '（這是一封試看的信，現在還沒有新版本。）'], en: ['The kitten and the puppy have learned a new trick.', 'There is one more book on the shelf.', '(This is a sample letter. There is no new version yet.)'] } };
const newsPart = () => api.demo === true || !PRODUCT.home ? '' : `<p>${_('新版本提醒')}</p><p><small>${S.room.news === '0' ? _('已经关掉，房间不会自己去看有没有新版本。') : _('每周最多去 GitHub 看一次有没有新版本，只读版本号和几句说明，不送出你的资料，也不会自己更新。')}${looking ? '<br>' + _('正在看…') : news.sample ? '' : newsHere() ? '<br>' + _('有新版本 {0}。', esc(news.version)) : news.state === 'ok' ? '<br>' + _('现在用的已经是最新版。') : news.state === 'none' ? '<br>' + _('连上了 GitHub，还没有公开的版本。') : news.state === 'net' ? '<br>' + _('上次没有连上，不影响房间。') : ''}</small><br>${newsHere() && !news.sample ? btn('go', _('看看有什么新东西'), 'data-k="news"', 'big') : ''}${btn('news-now', _('现在看一次'), looking ? 'disabled' : '')}${S.room.news === '0' ? btn('news-on', _('打开')) : btn('news-off', _('关掉'))}</p>`;
async function newsSet(k) {
  if (k === 'try') { news = { ...sampleNews }; copied = 0; shut(); return void bringNews(true); }
  if (k === 'later') { markNews(true); mail(); shut(); snd.meow(); cat.joy = 1; return say(_('好呀，过几天我再叼来给你看。'), 5000); }
  if (k === 'yes') { markNews(true); mail(); copied = await navigator.clipboard.writeText(newsLine()).then(() => 1, () => 2); return panel('news', true); }
  if (k === 'now') { looking = 1; again(); const r = await api.checkNews({ now: true }).catch(e => { console.error(e); return { ...news, state: 'net' }; }); looking = 0; news = r; mail(); return again(); }
  S.room.news = k === 'on' ? '1' : '0'; mail(); again(); await tell(api.setRoom({ news: S.room.news }));
}
function mail() { for (const [o, on] of [[envelope, letterNew()], [bulletin, !!bring || newsLies()]]) { if (o === bulletin && on) letterAt(); if (on !== !!o.parent) { if (on) scene.add(o); else o.removeFromParent(); stir(); } const i = hits.indexOf(o); if (o === bulletin && bring) { if (i >= 0) hits.splice(i, 1); continue; } if (on && i < 0) hits.push(o); if (!on && i >= 0) hits.splice(i, 1); } }
const LINES = ['昨晚很安静，窗台我巡过两遍。', '我先醒的，屋里的东西都在原处。', '新的一天，我先替你看了一眼。', '垫子我踩平了，等你来坐。', '我在地毯上打了个滚，然后来写信。', '门口没有动静，屋里暖和。', '昨天的事昨天放好，今天的写在下面。', '我把今天的事排了一下，不多不少。', '窗外亮了，我坐在这里等你。', '先坐一会儿，再看下面也不迟。'];
const cutTo = (t, n) => t.length > n ? t.slice(0, n) + '…' : t;
function letterPage() {
  const D = day(), N = Date.parse(D) / 864e5, next = addDays(D, 1), h = new Date().getHours(), T = [...openBox().filter(i => i.due), ...calItems(D)].sort((a, b) => a.due.localeCompare(b.due)), of = f => T.filter(f).slice(0, 6);
  const list = (t, r) => r.length ? `<h4>${t}</h4><ul>${r.map(i => `<li>${i.due.length > 10 ? `<b>${esc(i.due.slice(11))}</b> ` : ''}${esc(i.title || i.text || _('没有标题'))}${i.note && !i.cal ? ` <small>${esc(i.note)}</small>` : ''}</li>`).join('')}</ul>` : '';
  const late = T.filter(i => !i.cal && i.due.slice(0, 10) < D).slice(-6), now = of(i => i.due.startsWith(D)), then = of(i => i.due.startsWith(next)), ids = shelf(), id = ids[N % ids.length], e = id && bookIn(id).e[placeOf(id, D).n], old = S.items.filter(i => i.to === 'board' && i.text && isOld(i, D)), note = old[N * 7 % old.length];
  return `<h2 class="hide">${_('早上一封信')}</h2><article class="leaf letter"><p class="mark">${new Date(D + 'T12:00').toLocaleDateString(TAG[LANG], { month: 'long', day: 'numeric', weekday: 'long' })}</p><p>${h < 12 ? _('早上好。') : h < 18 ? _('下午好。') : _('晚上好。')}${LANG === 'en' ? ' ' : ''}${_(LINES[N % LINES.length])}</p>${now.length ? '' : `<p>${_('今天盒子里没有事，慢慢来。')}</p>`}${list(_('今天'), now)}${list(_('还没办的'), late)}${list(_('明天'), then)}${e ? `<h4>${esc(_('今天翻到的一页'))}</h4><p><q>${esc(id === 'words' ? e[0] + '  ' + e[3] : cutTo(e[2].slice(0, 2).join(LANG === 'en' ? ' ' : ''), 140))}</q><br><small>${esc(titleOf(id))}${id === 'words' ? '' : ' · ' + esc(e[0])}</small></p>` : ''}${note ? `<h4>${esc(_('你从前贴的一张'))}</h4><p><q>${esc(cutTo(note.text, 160))}</q><br><small>${esc(dueText(note.at, D, LANG))}</small></p>` : ''}<p class="sign">— ${esc(petName())}</p></article>${T.length ? btn('go', _('去看待办'), 'data-k="box"', 'big') : ''}${e ? btn('leaf', _('去读这一页'), `data-k="${id}"`) : ''}`;
}
const letterPart = () => !PRODUCT.letter ? '' : `<section class="room1 calset"><header><b>${_('早上一封信')}</b>${letterOn() ? '' : btn('letter-on', _('打开'))}</header>${letterOn() ? `<p>${_('每天早上五点后第一次来，门口会有一封信。')}${S.room.remind === '1' ? _('手机提醒也换成了信的短版，每天一条。') : ''}</p>${btn('go', _('看今天的信'), 'data-k="letter"')}${btn('letter-off', _('关掉'))}` : `<p>${_('每天早上五点后第一次来，门口会有一封信：今天和明天的事、还没办的事、今天翻到的一页书，有时还有你从前贴的一张便签。信在房间里写好，不用 Muse 额度。')}</p><p><small>${_('开着手机提醒的话，提醒会换成信的短版，每天一条。日历只写有几件，不写内容。')}</small></p>`}</section>`;
async function letterSet(on) { S.room.letter = on ? '1' : '0'; if (on) S.room.letterSeen = ''; mail(); again(); await tell(api.setRoom({ letter: S.room.letter })); if (on) say(_('写好了，今天的信在门口。'), 5000); }
function sawLetter() { if (S.room.letterSeen === day() || !letterOn()) return; S.room.letterSeen = day(); mail(); api.setRoom({ letterSeen: S.room.letterSeen }).catch(() => {}); }
async function remind(on) { S.room.remind = on ? '1' : '0'; if (!on) S.room.reminded = ''; again(); await tell(api.setRoom({ remind: S.room.remind })); if (!on) say(_('关掉了。Muse 里那个每天的定时也可以请它删掉。'), 6000); }
/* ---------- 存储柜：什么文件都能放。先切成小块再送到空间自己的服务器，取回来时再拼上 ---------- */
let cab = null, bin = null, fsort = '', fq = '', fmore = false, sure = false, fileOn = null, sending = [], pumping = false, small1 = new Map();
const KINDS = { all: '我的上传', pic: '图片', doc: '文档', video: '视频', audio: '音频', other: '其他' }, KICON = { all: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.500a4.300 4.300 0 0 1-.5 8.500M12 20v-8M9 14.500l3-3 3 3"/>', pic: ICONS.wall, doc: '<path d="M6 3.500h8l4 4v13H6ZM14 3.500v4h4M9 12h6M9 15.500h6"/>', video: '<path d="M4 5.500h16v13H4ZM10 9v6l5-3Z"/>', audio: '<path d="M9 17.500V6l10-2v11.500"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/>', other: '<path d="M4 7.500 12 3.500l8 4v9l-8 4-8-4ZM4 7.500l8 4 8-4M12 11.500v9"/>' };
const sizeOf = n => n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : n < 1073741824 ? (n / 1048576).toFixed(1) + ' MB' : (n / 1073741824).toFixed(1) + ' GB', extOf = n => (/\.[^.\s]{1,8}$/.exec(n) || [''])[0].toLowerCase(), sumOf = l => l.reduce((n, f) => n + f.size, 0), fileDay = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
async function readFiles() {
  try { const all = async bin => { const a = await api.listFiles({ bin }); for (let r = a; r.more;) { r = await api.listFiles({ bin, from: a.files.length }); a.files.push(...r.files); } return a; }; cab = await all(false); bin = cab.binned ? (await all(true)).files : []; cab.shots = await readShots(); } catch (e) { console.error(e); if (!cab) cab = { bad: 1, files: [], shots: [], used: 0, binned: 0, free: 0, total: 0 }; }
  if (open === 'files' && !fileOn) again();
}
/* 从墙上换下来的照片，也列在图片里 */
let fmost = 200, seeShots = null; const shotName = s => s.title || s.text || _('照片'), readShots = async () => { const l = []; for (let r = { more: true }; r.more;) { r = await api.listShots({ from: l.length }); l.push(...r.items); } return l; };
const shotRow = s => `<li><button class="frow" data-a="pic" data-i="${s.id}"><i><img alt="" data-p="${s.id}" src="${esc(small1.get('p' + s.id) || '')}"></i><span><b>${esc(shotName(s))}</b><small>${_('可以挂上墙')} · ${esc(s.at)}</small></span></button></li>`;
function watchShots() { seeShots?.disconnect(); seeShots = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { seeShots.unobserve(e.target); shotThumb(e.target); } }, { root: $('panel'), rootMargin: '200px' }); document.querySelectorAll('#fbody img[data-p]').forEach(o => { if (!small1.get('p' + o.dataset.p)) seeShots.observe(o); }); }
async function shotThumb(o) { const id = o.dataset.p, k = 'p' + id; try { if (!small1.get(k)) { const { src } = await api.getPhoto({ id: +id }); if (!src) return; const m = new Image(); m.src = src; await m.decode(); const c = document.createElement('canvas'), z = Math.max(96 / m.naturalWidth, 96 / m.naturalHeight); c.width = c.height = 96; c.getContext('2d').drawImage(m, 48 - m.naturalWidth * z / 2, 48 - m.naturalHeight * z / 2, m.naturalWidth * z, m.naturalHeight * z); small1.set(k, c.toDataURL('image/jpeg', .75)); } o.src = small1.get(k); } catch (e) { console.error(e); } }
const fileRow = f => `<li>${fsort === 'bin' ? `<div class="frow">` : `<button class="frow" data-a="f-see" data-k="${f.id}">`}<i>${f.pic ? `<img alt="" data-t="${f.id}" src="${esc(small1.get(f.id) || '')}">` : icon(KICON[f.sort], 24)}</i><span><b>${esc(f.name)}</b><small>${sizeOf(f.size)} · ${fileDay(f.at)}</small></span>${fsort === 'bin' ? btn('f-back', _('放回来'), `data-k="${f.id}"`) + '</div>' : '</button>'}</li>`;
function filesBody() {
  if (!cab) return `<p class="sheet">${_('正在打开…')}</p>`; if (cab.bad) return `<p>${_('存储柜没打开，关上再试一次。')}</p>`;
  if (fsort || fq.trim()) { const l = (fsort === 'bin' ? bin : cab.files).filter(f => (!fsort || fsort === 'all' || fsort === 'bin' || f.sort === fsort) && foundIn(f.name, fq)); if (fsort !== 'bin' && fsort !== 'all' && (!fsort || fsort === 'pic')) { l.push(...cab.shots.filter(s => foundIn(shotName(s) + ' ' + s.text, fq)).map(s => ({ shot: s, at: Date.parse(s.at + 'T12:00:00') || 0 }))); l.sort((a, b) => b.at - a.at); } return (l.length ? `<ul class="files">${l.slice(0, fmost).map(f => f.shot ? shotRow(f.shot) : fileRow(f)).join('')}</ul>${l.length > fmost ? btn('f-most', _('再看 200 个')) : ''}` : `<p>${fq.trim() ? _('没有找到，换个词试试。') : _('这里还是空的。')}</p>`) + (fsort === 'bin' ? `<p class="sheet">${_('拿掉的文件留 {0} 天，之后彻底删除。', BOX.days)}</p>${bin.length ? btn('f-empty', sure ? _('再点一次，彻底删除 {0} 个文件', bin.length) : _('现在就清空'), '', sure ? 'big' : '') : ''}` : ''); }
  const taken = Math.max(cab.total - cab.free, cab.used);
  return `<section class="room1"><header><b>${_('储存空间')}</b>${btn('f-more', _('明细'), `aria-expanded="${fmore}"`)}</header><p>${cab.total ? _('已用 {0} · 可用 {1} · 总共 {2}', sizeOf(taken), sizeOf(cab.free), sizeOf(cab.total)) : _('已用 {0}', sizeOf(cab.used))}</p>${cab.total ? `<div class="bar"><i style="width:${Math.min(100, Math.max(1.5, taken / cab.total * 100))}%"></i></div>` : ''}${fmore ? `<dl>${[[_('你的文件'), cab.used - cab.binned], [_('拿掉的文件'), cab.binned], ...(cab.total ? [[_('系统和别的程序'), Math.max(0, taken - cab.used)]] : [])].map(([t, n]) => `<div><dt>${t}</dt><dd>${sizeOf(n)}</dd></div>`).join('')}</dl>${cab.total ? `<small>${_('这是 Muse 的电脑报的数字，真正能用的可能少一些。')}</small>` : ''}` : ''}</section><div class="kinds">${Object.keys(KINDS).map(k => { const l = k === 'all' ? cab.files : cab.files.filter(f => f.sort === k); return `<button data-a="f-sort" data-k="${k}">${icon(KICON[k], 28)}<b>${_(KINDS[k])}</b><small>${_('{0} 个', l.length + (k === 'pic' ? cab.shots.length : 0))} · ${sizeOf(sumOf(l))}</small></button>`; }).join('')}</div>${bin.length ? btn('f-sort', _('拿掉的文件 {0}', bin.length), 'data-k="bin"') : ''}<p class="sheet">${_('点开任何文件都能预览、下载。文件只存在你自己的 Muse 里。房间的备份不含这些文件，重要的请另外留一份。')} ${_('从墙上换下来的照片也在“图片”里，备份里有它们。')}</p>`;
}
const sendRow = () => sending.map((s, i) => `<p class="send"><span>${esc(s.f.name)}</span><b>${s.bad ? _('没有放成') : i ? _('等着') : Math.floor(s.done * 100) + '%'}</b>${s.bad ? btn('f-again', _('再试'), `data-k="${s.n}"`) : ''}${btn('f-stop', _('不放了'), `data-k="${s.n}"`)}</p>`).join('');
function filesPage() {
  if (fileOn) return filePage(); const back = fsort ? `<button class="back" data-a="f-home" aria-label="${_('返回')}">‹</button>` : '';
  setTimeout(readThumbs); return `<h2>${back}${fsort === 'bin' ? _('拿掉的文件') : fsort ? _(KINDS[fsort]) : esc(nameOfPart('files'))}</h2><div class="find"><input id="fq" type="search" enterkeyhint="search" autocomplete="off" aria-label="${_('搜文件名')}" placeholder="${_('搜文件名')}" value="${esc(fq)}">${btn('f-pick', _('放文件'), '', 'big')}</div><div id="fsend">${sendRow()}</div><div id="fbody">${filesBody()}</div>`;
}
const fillFiles = () => { sure = false; if ($('fbody')) { $('fbody').innerHTML = filesBody(); readThumbs(); } }, fillSend = () => { if ($('fsend')) $('fsend').innerHTML = sendRow(); };
async function readThumbs() {
  watchShots();
  const want = [...document.querySelectorAll('#fbody img[data-t]')].map(o => o.dataset.t).filter(id => !small1.has(id)); want.forEach(id => small1.set(id, ''));
  for (let i = 0; i < want.length; i += 6) try { for (const [id, src] of Object.entries((await api.getThumbs({ ids: want.slice(i, i + 6) })).thumbs)) { small1.set(id, src); const o = document.querySelector(`#fbody img[data-t="${id}"]`); if (o) o.src = src; } } catch (e) { console.error(e); want.slice(i).forEach(id => small1.delete(id)); break; }
}
/* 放进来 */
const base64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => no(r.error); r.readAsDataURL(b); });
async function thumbOf(f) { if (!f.type.startsWith('image/') || f.size > 40e6) return; try { const b = await createImageBitmap(f, { resizeWidth: 240, resizeQuality: 'medium' }), c = document.createElement('canvas'), k = Math.max(96 / b.width, 96 / b.height); c.width = c.height = 96; c.getContext('2d').drawImage(b, 48 - b.width * k / 2, 48 - b.height * k / 2, b.width * k, b.height * k); b.close(); const s = c.toDataURL('image/jpeg', .75); return s.length < 2e4 ? s : undefined; } catch {} }
let sent = 0; function takeFiles(l) {
  const big = l.filter(f => f.size > BOX.most); if (big.length) say(_('{0} 太大了，一个文件最多 {1}。', big[0].name, sizeOf(BOX.most)), 6000);
  l = l.filter(f => f.size <= BOX.most); if (!l.length) return; sending.push(...l.map(f => ({ f, n: ++sent, done: 0 }))); if (open !== 'files') panel('files'); else { if (fileOn) { closeFile(); panel('files', true); } fillSend(); } pump();
}
async function pump() {
  if (pumping) return; pumping = true; const got = [];
  for (let s; (s = sending.find(x => !x.bad));) {
    sending.sort((a, b) => (b === s) - (a === s)); fillSend(); const f = s.f, name = f.name.length > 200 ? f.name.slice(0, 200 - extOf(f.name).length) + extOf(f.name) : f.name;
    try {
      const { id, parts, sort } = await api.startFile({ name, type: f.type.slice(0, 120), size: f.size, thumb: await thumbOf(f) }), part = async n => { const data = await base64(f.slice(n * BOX.step, (n + 1) * BOX.step)); for (let t = 0; ; t++) try { return await api.sendPiece({ id, n, data }); } catch (e) { if (t > 1 || s.stop) throw e; await new Promise(r => setTimeout(r, 1500 * (t + 1))); } };
      for (let n = 0; n < parts && !s.stop; n++) { await part(n); s.done = (n + 1) / parts; fillSend(); }
      if (!s.stop) { let r = await api.endFile({ id }); if (!r.ok) { for (const n of r.missing) await part(n); r = await api.endFile({ id }); } if (!r.ok) throw Error('missing pieces'); got.push(sort); }
      sending = sending.filter(x => x !== s);
    } catch (e) { console.error(e); if (s.stop) sending = sending.filter(x => x !== s); else s.bad = true; }
    fillSend(); if (got.length && !s.bad) await readFiles();
  }
  pumping = false; if (got.length) { cat.joy = 1.2; const k = [...new Set(got)]; say(_('收好了 {0} 个，放在{1}。', got.length, k.map(x => _(KINDS[x])).join(LANG === 'en' ? ', ' : '、')), 5000); }
}
/* 点开一个 */
const TYPES = { '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.wav': 'audio/wav', '.flac': 'audio/flac', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' }, WORDS = /\.(txt|md|csv|tsv|json|xml|html?|log|ics|vcf)$/i;
function closeFile() { if (!fileOn) return; enlarge(false); const m = $('panel').querySelector('video,audio'); if (m) { m.onerror = m.onpause = null; m.pause(); m.removeAttribute('src'); m.load(); } aside('file', false); if (fileOn.url) URL.revokeObjectURL(fileOn.url); fileOn.off = true; fileOn = null; snd.sleep(document.hidden); }
// 只取这个空间自己的地址，别处的一律不连
const ownPiece = u => { if (new URL(u, location.href).origin !== location.origin) throw Error('not from this space'); return fetch(u); };
async function fetchFile() {
  const s = fileOn, f = s.f; s.pct = 0; s.bad = ''; panel('files', true);
  try {
    const { urls, blob } = await api.openFile({ id: f.id }), bits = blob ? [blob] : Array(urls.length); let next = 0, done = 0;
    if (!blob) await Promise.all([0, 1, 2].map(async () => { while (next < urls.length && !s.off) { const n = next++; for (let t = 0; ; t++) try { const r = await ownPiece(urls[n]); if (!r.ok) throw Error('HTTP ' + r.status); bits[n] = await r.blob(); break; } catch (e) { if (t > 1 || s.off) throw e; await new Promise(r => setTimeout(r, 1000)); } s.pct = Math.floor(++done / urls.length * 100); if (fileOn === s && $('fpct')) $('fpct').textContent = s.pct + '%'; } }));
    if (s.off) return; const b = new Blob(bits, { type: TYPES[extOf(f.name)] || (/^(image|video|audio)\//.test(f.type) ? f.type : 'application/octet-stream') }); if (b.size !== f.size) throw Error('size');
    if (WORDS.test(f.name)) { const u = await b.slice(0, 60000).arrayBuffer(); try { s.text = new TextDecoder('utf-8', { fatal: b.size <= 60000 }).decode(u); } catch { s.text = new TextDecoder('gb18030').decode(u); } s.text = s.text.slice(0, 20000); }
    s.file = new File([b], f.name, { type: b.type }); bits.length = 0; const url = URL.createObjectURL(b); s.pct = null; panel('files', true); s.url = url; $('fview').innerHTML = fileView(s);
    const m = $('fview').querySelector('video,audio,img'); if (m?.tagName === 'VIDEO') wirePlayer(m); if (m) { m.onerror = () => { enlarge(false); $('fview').querySelector('.view').innerHTML = `<p class="sheet">${_('这台设备打不开这种格式，可以下载后再看。')}</p>`; }; m.onplay = () => snd.sleep(true); m.onpause = m.onended = () => snd.sleep(document.hidden); }
  } catch (e) { console.error(e); if (!s.off) { s.pct = null; s.bad = _('没有取回来，再试一次。'); panel('files', true); } }
}
// 放视频用自己的一排按钮，不用浏览器自带的：在 Muse 的手机应用里，自带的全屏键会让整个应用卡死。“放大”只在这一页里铺满，从不调用系统全屏
const VI = { play: '<path d="M8 5.500v13l10.500-6.500Z"/>', pause: '<path d="M8 5.500v13M16 5.500v13"/>', loud: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM16 9.500l5 5M21 9.500l-5 5"/>', big: '<path d="M4 9.500V4h5.500M20 14.500V20h-5.500M4 4l6 6M20 20l-6-6"/>', small: '<path d="M10 4.500V10H4.500M14 19.500V14h5.500M10 10 4 4M14 14l6 6"/>', turn: '<path d="M19.500 12a7.500 7.500 0 1 1-2.500-5.600M17.500 3v4h-4"/>' };
const playerOf = url => `<div class="player" id="player"><video src="${url}" playsinline webkit-playsinline disablepictureinpicture disableremoteplayback preload="metadata"></video><button class="hit" type="button" aria-label="${_('播放')}">${icon(VI.play, 34)}</button><div class="vbar"><button type="button" data-v="play" aria-label="${_('播放')}">${icon(VI.play, 24)}</button><input type="range" min="0" max="1000" value="0" aria-label="${_('进度')}"><span>0:00</span><button type="button" data-v="mute" aria-label="${_('静音')}" aria-pressed="false">${icon(VI.loud, 24)}</button><button type="button" data-v="turn" aria-label="${_('转过来')}">${icon(VI.turn, 24)}</button><button type="button" data-v="big" aria-label="${_('放大')}">${icon(VI.big, 24)}</button></div></div>`;
function enlarge(on) {
  document.body.classList.toggle('watching', on); const p = $('player'); if (!p) return; const v = p.querySelector('video'), b = p.querySelector('[data-v=big]');
  p.classList.toggle('big', on); p.classList.toggle('turn', on && v.videoWidth > v.videoHeight); b.innerHTML = icon(on ? VI.small : VI.big, 24); b.setAttribute('aria-label', on ? _('缩小') : _('放大'));
}
function wirePlayer(v) {
  const p = $('player'), bar = p.querySelector('input'), clock = p.querySelector('span'), hit = p.querySelector('.hit'), pb = p.querySelector('[data-v=play]'); let held = false, rest = 0;
  const mmss = s => { s = Math.floor(s || 0); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, len = () => Number.isFinite(v.duration) ? v.duration : 0;
  const awake = () => { p.classList.remove('quiet'); clearTimeout(rest); if (!v.paused) rest = setTimeout(() => { if (!v.paused && !held) p.classList.add('quiet'); }, 2800); };
  const show = () => { const on = !v.paused && !v.ended; p.classList.toggle('on', on); pb.innerHTML = icon(on ? VI.pause : VI.play, 24); for (const b of [pb, hit]) b.setAttribute('aria-label', on ? _('暂停') : _('播放')); awake(); };
  const tick = () => { bar.disabled = !len(); if (!held && len()) bar.value = v.currentTime / len() * 1000; clock.textContent = mmss(v.currentTime) + (len() ? ' / ' + mmss(len()) : ''); }, flip1 = () => v.paused || v.ended ? v.play().catch(() => {}) : v.pause();
  for (const e of ['play', 'pause', 'ended']) v.addEventListener(e, show); for (const e of ['timeupdate', 'durationchange', 'loadedmetadata', 'seeked']) v.addEventListener(e, tick);
  hit.onclick = () => { if (p.classList.contains('quiet')) return awake(); flip1(); };
  bar.oninput = () => { held = true; awake(); clock.textContent = mmss(bar.value / 1000 * len()) + ' / ' + mmss(len()); }; bar.onchange = () => { v.currentTime = bar.value / 1000 * len(); held = false; awake(); };
  p.querySelector('.vbar').onclick = e => { const b = e.target.closest('[data-v]'), k = b?.dataset.v; awake(); if (k === 'play') flip1(); if (k === 'mute') { v.muted = !v.muted; b.innerHTML = icon(v.muted ? VI.mute : VI.loud, 24); b.setAttribute('aria-pressed', v.muted); } if (k === 'big') enlarge(!p.classList.contains('big')); if (k === 'turn') p.classList.toggle('turn'); };
  p.oncontextmenu = e => e.preventDefault(); v.addEventListener('webkitbeginfullscreen', () => v.webkitExitFullscreen?.()); tick();
}
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('watching')) { e.stopImmediatePropagation(); enlarge(false); } }, true);
// 视频在放，时间却五秒没动：先在原来的地方重新接上；再卡就说清楚，让人下载
let at1 = -1, stuck = 0; function unstick() {
  const s = fileOn, m = s?.url && $('fview')?.querySelector('video'); if (!m || m.paused || m.ended || m.seeking || document.hidden) { stuck = 0; at1 = -1; return; }
  if (m.currentTime !== at1) { at1 = m.currentTime; stuck = 0; return; } if (++stuck < 5) return; stuck = 0; const t = at1; at1 = -1;
  if (s.again) { m.pause(); $('fnote').textContent = _('视频又卡住了。可以再点播放，或者下载后再看。'); return; }
  s.again = 1; m.addEventListener('loadedmetadata', () => { m.currentTime = t; m.play().catch(() => {}); }, { once: true }); m.load();
}
function fileView(s) {
  const f = s.f; if (s.pct != null) return `<p class="sheet">${_('正在取…')} <b id="fpct">${s.pct}%</b></p>`; if (!s.url) return `${s.bad ? `<p>${s.bad}</p>` : `<p class="sheet">${_('这个文件比较大，取回来要等一会儿，只能下载，不在这里打开。')}</p>`}${btn('f-get', s.bad ? _('再试') : _('取回来'), '', 'big')}`;
  const can = !!navigator.canShare?.({ files: [s.file] }), small = f.size <= BOX.play, pdf = extOf(f.name) === '.pdf';
  return `<div class="view">${!small ? '' : f.sort === 'pic' ? `<img alt="${esc(f.name)}" src="${s.url}">` : f.sort === 'video' ? `${playerOf(s.url)}<p id="fnote" role="status"></p>` : f.sort === 'audio' ? `<audio src="${s.url}" controls controlslist="nodownload"></audio>` : s.text != null ? `<pre>${esc(s.text)}</pre>` : pdf ? '' : `<p class="sheet">${_('这种文件在这里打不开，下载后再看。')}</p>`}</div>${pdf ? `<a class="act big" target="_blank" href="${s.url}">${_('打开')}</a>` : ''}${can ? btn('f-share', _('保存或分享'), '', pdf ? '' : 'big') : ''}${!can || pdf || matchMedia('(hover:hover)').matches ? `<a class="act ${can || pdf ? '' : 'big'}" download="${esc(f.name)}" href="${s.url}">${_('下载')}</a>` : ''}`;
}
const filePage = () => { const f = fileOn.f; return `<h2 class="fhead"><button class="back" data-a="f-home" aria-label="${_('返回')}">‹</button><span>${esc(f.name)}</span></h2><small>${sizeOf(f.size)} · ${fileDay(f.at)}</small><div id="fview">${fileView(fileOn)}</div><form id="fname"><input id="fn" aria-label="${_('文件名')}" value="${esc(f.name)}" maxlength="200"><button class="act">${_('改名')}</button></form><label class="field">${_('分类')}<select id="fsort">${Object.keys(KINDS).slice(1).map(k => `<option value="${k}" ${k === f.sort ? 'selected' : ''}>${_(KINDS[k])}</option>`).join('')}</select></label>${f.sort === 'pic' && fileOn.url ? btn('f-hang', _('挂上墙'), '', 'big') : ''}${btn('f-del', _('拿掉'))}`; };
async function renameFile(name) { const s = fileOn, e = extOf(s.f.name); if (!name || name === s.f.name) return; if (e && !extOf(name)) name = name.slice(0, 200 - e.length) + e; if (await tell(api.editFile({ id: s.f.id, name }))) { s.f.name = name; if (fileOn === s) { $('panel').querySelector('.fhead span').textContent = $('fn').value = name; const d = $('fview').querySelector('a[download]'); if (d) d.download = name; if (s.file) s.file = new File([s.file], name, { type: s.file.type }); } say(_('改好了。'), 2000); } }
async function moveFile(sort) { const s = fileOn; if (await tell(api.editFile({ id: s.f.id, sort }))) { s.f.sort = sort; say(_('放到{0}里了。', _(KINDS[sort])), 2500); } }
async function fileClick(a, k, b) {
  if (a === 'pick') return $('infile').click(); if (a === 'more') { fmore = !fmore; return fillFiles(); } if (a === 'most') { fmost += 200; return fillFiles(); } if (a === 'hang') { const { f, file } = fileOn; if (file) { closeFile(); hangAll([file]); } return; } if (a === 'share') return navigator.share({ files: [fileOn.file] }).catch(() => {});
  if (a === 'sort') { fsort = k; fmost = 200; fq = ''; sure = false; panel('files', true); $('panel').scrollTop = 0; } if (a === 'home') { if (fileOn) { closeFile(); readFiles(); } else fsort = fq = ''; panel('files', true); $('fq').value = fq; }
  if (a === 'see') { const f = cab.files.find(x => x.id === k); fileOn = { f, pct: null }; aside('file', true); panel('files', true); $('panel').scrollTop = 0; if (f.size <= BOX.play) fetchFile(); } if (a === 'get') fetchFile();
  if (a === 'del') { const { f } = fileOn; b.disabled = true; if (await tell(api.removeFile({ id: f.id }))) { closeFile(); cab.files = cab.files.filter(x => x !== f); await readFiles(); again(); say(_('拿掉了，{0} 天内还能在“拿掉的文件”里找回来。', BOX.days), 5000); } else b.disabled = false; }
  if (a === 'back') { b.disabled = true; if (await tell(api.removeFile({ id: k, back: true }))) await readFiles(); }
  if (a === 'empty') { if (!sure) { fillFiles(); sure = true; $('fbody').innerHTML = filesBody(); return; } sure = false; b.disabled = true; if (await tell(api.emptyBin({}))) { fsort = ''; await readFiles(); again(); } }
  if (a === 'stop') { const s = sending.find(x => x.n === +k); if (s) { s.stop = true; if (s.bad || s !== sending[0] || !pumping) sending = sending.filter(x => x !== s); fillSend(); } } if (a === 'again') { const s = sending.find(x => x.n === +k); if (s) { s.bad = false; s.done = 0; fillSend(); pump(); } }
}
/* ---------- 本领：外加的包教给猫的事。什么时候能做、做几次，由服务器决定；这里只负责问和显示 ---------- */
let abilities = []; const stateOf = id => (S.skills ||= {})[id] || { set: {}, out: [], seen: 1, busy: 0, gone: 0, run: '' }, ability = id => abilities.find(x => x.id === id), isOn = s => !s.old && !stateOf(s.id).gone && (stateOf(s.id).on ?? (s.from === 'bank' ? 1 : 0)) === 1;
const readSkills = async () => { if (talents.length && api.listSkills) try { abilities = (await api.listSkills({})).skills; } catch (e) { console.error(e); } };
const clock = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }, unseen = () => abilities.filter(s => isOn(s) && stateOf(s.id).out.length && !stateOf(s.id).seen), told1 = new Set();
const keepSkill = async (id, x) => { const r = await tell(api.setSkill({ id, ...x })); if (r) S.skills[id] = r.state; return r; }, sawSkill = id => { const st = stateOf(id); if (st.out.length && !st.seen && !st.busy) { st.seen = 1; api.setSkill({ id, seen: 1 }).catch(() => {}); } };
/* 有新的结果：一句话的直接说，别的先叫一声，点猫就能看到 */
function announce(s) { if (isOut()) return; const st = stateOf(s.id); if (told1.has(st.run)) return; told1.add(st.run); if (open === 'skill' && act1 === s.id) { peek = false; sawSkill(s.id); return again(); } cat.joy = 1.2; if (s.show === 'bubble') { sawSkill(s.id); say(st.out[0], 9000); } else say(_('{0}准备好了，点我看看。', nameIn(s)), 7000); }
async function runSkill(id, by, item) {
  const s = ability(id); if (!s) return; let r; try { r = await api.runSkill({ id, by, day: day(), time: clock(), ...(item ? { item } : {}) }); } catch (e) { console.error(e); r = { ok: false, why: 'muse' }; }
  if (!r.ok) { if (by === 'tap') say(r.why === 'busy' ? _('还在想，等一下就好。') : _('这次没做成，过一会儿再试。'), 4000); return; }
  S.skills[id] = r.state; if (r.state.busy) wake(); if (by !== 'tap') return r.state.busy ? 0 : announce(s);
  if (s.show === 'bubble') { if (!r.state.busy) return announce(s); again(); return say(_('让我想想。'), 3000); } peek = false; act1 = id; told1.add(r.state.busy ? '' : r.state.run); panel('skill', open === 'skill'); sawSkill(id);
}
let auto1 = false; async function autoSkills(by, item) {
  if (auto1 || !S.room.roomName || S.room.skills === '0' || document.hidden) return; auto1 = true; const D = day(), now = clock();
  for (const s of abilities) { const st = stateOf(s.id); if (!isOn(s) || !s.on.includes(by) || st.busy || (st.day === D && st.n >= s.max) || (by === 'daily' && (st.daily === D || now < (st.set.time || s.time)))) continue; await runSkill(s.id, by, item); } auto1 = false;
}
const skillRow = () => { const fresh = unseen(), can = abilities.filter(s => isOn(s) && s.on.includes('tap') && !fresh.includes(s)); return abilities.length || odd.length ? fresh.map(s => btn('skill', esc(_('看看：{0}', nameIn(s))), `data-k="${esc(s.id)}"`, 'big gift')).join('') + `<div class="skills">${can.map(s => btn('do', esc(nameIn(s)), `data-k="${esc(s.id)}" ${stateOf(s.id).busy ? 'disabled' : ''}`)).join('')}${btn('go', _('本领'), 'data-k="skills"')}</div>` : ''; };
const NEEDS = { todos: '待办', notes: '便签', item: '刚放进来的东西', add: '可以添待办', web: '可以上网查', calendar: '你的日历' }, WHEN = { tap: '点一下', enter: '进房间时', new: '放进新东西时', daily: '每天' };
const sayOf = s => s.say?.[LANG] || '';
function skillsPage() {
  const here = abilities.filter(s => !stateOf(s.id).gone), away1 = abilities.filter(s => stateOf(s.id).gone), old = [...odd.map(k => ({ name: nameIn(k) })), ...here.filter(s => s.old).map(s => ({ name: nameIn(s), id: s.id }))];
  const field = (s, f) => { const v = stateOf(s.id).set[f.id] ?? f.def, a = `data-s="${esc(s.id)}" data-f="${esc(f.id)}"`, t = esc(nameIn(f)); return f.type === 'switch' ? `<label class="check"><input type="checkbox" ${a} ${v === '1' ? 'checked' : ''}>${t}</label>` : `<label class="field"><span>${t}</span>${f.type === 'choice' ? `<select ${a}>${f.options.map(o => `<option value="${esc(o.id)}" ${o.id === v ? 'selected' : ''}>${esc(nameIn(o))}</option>`).join('')}</select>` : `<input id="f-${esc(s.id)}-${esc(f.id)}" ${a} maxlength="100" value="${esc(v)}">`}</label>`; };
  return `<h2>${_('本领')}</h2>${here.some(s => !s.old && s.on.some(x => x !== 'tap')) ? `<label class="check"><input type="checkbox" id="allskills" ${S.room.skills === '0' ? '' : 'checked'}>${_('可以自己来找我')}</label><p><small>${_('关掉以后，只有你点它才会做。')}</small></p>` : ''}<ul>${here.filter(s => !s.old).map(s => {
    const on = isOn(s), st = stateOf(s.id), auto = s.on.some(x => x !== 'tap');
    return `<li><strong>${esc(nameIn(s))}</strong>${sayOf(s) ? `<p>${esc(sayOf(s))}</p>` : ''}<p><small>${_('什么时候：{0}', s.on.map(x => _(WHEN[x])).join(_('、')))}<br>${s.needs.length ? _('用得到：{0}', s.needs.map(x => _(NEEDS[x])).join(_('、'))) + '<br>' : ''}${s.from === 'ask' ? _('每次会用一点 Muse 额度。') + (auto ? _('自己来的每天最多 {0} 次。', s.max) : '') : _('不用 Muse 额度。')}</small></p><label class="check"><input type="checkbox" data-on="${esc(s.id)}" ${on ? 'checked' : ''}>${_('打开')}</label>${on ? (s.on.includes('daily') ? `<label class="field"><span>${_('每天几点')}</span><input type="time" id="f-${esc(s.id)}-time" data-s="${esc(s.id)}" data-f="time" value="${esc(st.set.time || s.time)}"></label>` : '') + s.set.map(f => field(s, f)).join('') + (s.on.includes('tap') ? btn('do', st.busy ? _('在想…') : _('来一个'), `data-k="${esc(s.id)}" ${st.busy ? 'disabled' : ''}`, 'big') : '') : ''}${st.out.length && s.show !== 'bubble' ? btn('skill', _('上一次的'), `data-k="${esc(s.id)}"`) : ''}${btn('gone', _('拿掉'), `data-k="${esc(s.id)}"`)}</li>`;
  }).join('')}${old.map(s => `<li><strong>${esc(s.name)}</strong><p>${_('这个本领需要更新房间。')}</p>${s.id ? btn('gone', _('拿掉'), `data-k="${esc(s.id)}"`) : ''}</li>`).join('')}</ul>${away1.length ? `<h3>${_('拿掉的')}</h3><ul>${away1.map(s => `<li>${esc(nameIn(s))} ${btn('ungone', _('放回来'), `data-k="${esc(s.id)}"`)}</li>`).join('')}</ul>` : ''}`;
}
function skillPage() {
  const s = ability(act1); if (!s) return `<h2>${_('本领')}</h2>`; const st = stateOf(s.id), o = st.out, P = (x, c = '') => `<p class="${c}">${esc(x).replace(/\n/g, '<br>')}</p>`;
  const body = st.busy ? `<p class="sheet" role="status">${_('在想…')}</p>` : !o.length ? `<p>${_('还没有。')}</p>` : s.show === 'quiz' ? `${P(o[0], 'ask')}${o[1] ? peek ? `<div class="sheet answer" role="status">${o.slice(1).map(x => P(x)).join('')}</div>` : btn('peek', _('看答案'), '', 'big') : ''}` : s.show === 'list' && o.length > 1 ? `<h3>${esc(o[0])}</h3><ul>${o.slice(1).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : o.length > 1 ? `<h3>${esc(o[0])}</h3>${o.slice(1).map(x => P(x)).join('')}` : P(o[0], 'ask');
  return `<h2>${esc(nameIn(s))}</h2>${body}${isOn(s) && s.on.includes('tap') && !st.busy ? btn('do', _('再来一个'), `data-k="${esc(s.id)}"`, s.show === 'quiz' && !peek && o[1] ? '' : 'big') : ''}${btn('go', _('本领'), 'data-k="skills"')}`;
}
const shut = () => {  closeFile(); $('panel').hidden = true; document.body.classList.remove('sheet-up'); if (open && back0) { glide(back0); back0 = null; } open = ''; }, again = () => { if (open && !$('panel').hidden) panel(open, true); };
function use(k) { if (k === 'light') return flip(); if (isOut() && k === 'cat') return open === 'out' ? 0 : panel('out'); if (k === 'yarn') return pet('play'); if (k === 'bowl') return pet('feed'); if (k === 'cat') { if (bring && !open) return bring === 'wait' ? giveNews() : 0; const s = unseen()[0]; if (s && !open) { act1 = s.id; peek = false; panel('skill'); return sawSkill(s.id); } if (S.out && !S.out.seen && !open) return panel('find'); return pet('pat'); } if (k === 'sofa') { document.body.classList.add('rest'); shut(); menu(false); lookAt('sofa'); snd.purr(4); return say(_('坐一会儿吧，东西我看着。点一下就回来。'), 4000); } if (k) panel(k); }
function flip() { night = !night; ui(); if (calm) { n = +night; mood(); } api.setRoom({ light: night === hourNight() ? 'auto' : night ? 'night' : 'day' }); say(night ? _('灯点上了。') : _('早。'), 2500); }

/* 翻页：旧的一页绕着书脊翻过去，新的一页在下面 */
function flipTo(d) { const old = $('leaf'); if (!old || list) return; const n = BOOKS[book].e.length, i = (+old.dataset.n + d + n) % n, ghost = old.cloneNode(true); page = i; snd.page(); panel('shelf', true); $('panel').scrollTop = 0; const leaf = $('leaf'); if (calm || !leaf) return; ghost.removeAttribute('id'); ghost.setAttribute('aria-hidden', true); ghost.className = 'leaf ghost ' + (d > 0 ? 'over' : 'from'); if (d < 0) { const c = leaf.cloneNode(true); c.removeAttribute('id'); c.setAttribute('aria-hidden', true); c.className = 'leaf ghost from'; leaf.parentNode.append(c); const keep = leaf.innerHTML; leaf.innerHTML = ghost.innerHTML; setTimeout(() => { if (leaf.isConnected) leaf.innerHTML = keep; c.remove(); }, 460); } else { leaf.parentNode.append(ghost); setTimeout(() => ghost.remove(), 460); } }
let swipe = null; $('panel').addEventListener('pointerdown', e => { swipe = open === 'shelf' && !list && e.target.closest('.book') && !e.target.closest('button') ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; });
$('panel').addEventListener('pointerup', e => { if (!swipe || e.pointerId !== swipe.id) return; const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y; swipe = null; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4 && !String(getSelection())) flipTo(dx < 0 ? 1 : -1); }); $('panel').addEventListener('pointercancel', () => { swipe = null; });
addEventListener('keydown', e => { if (open === 'shelf' && !/INPUT|SELECT/.test(e.target.tagName) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) flipTo(e.key === 'ArrowRight' ? 1 : -1); });

/* ---------- 布置 ---------- */
let toolT = 0, arr = false, sel = null, held = null, mark = null, saveT = 0; const PAINT = ['', '#f3f0e6', '#ffe3b5', '#bfe0ae', '#9fcdf5', '#f7b3a6', '#c3a9ec', '#7fa893'];
// 存布置一次只存一回，前一回没存完就等着；没存完时不拿后台的旧样子来盖
let kept = 0, saving = 0, queue1 = Promise.resolve(); const keepLayout = () => { kept = performance.now() + 2500; clearTimeout(saveT); saveT = setTimeout(() => { saving++; queue1 = queue1.then(() => { const l = L(), ids = new Set(S.items.map(i => i.id)); for (const k in l.photo) if (!ids.has(+k)) delete l.photo[k]; return Promise.race([tell(api.saveLayout({ layout: l })), pause(20000)]); }).finally(() => { saving--; kept = Math.max(kept, performance.now() + 500); }); }, 500); }, arranging = () => arr || !!sel || saving > 0 || performance.now() < kept;
const isFloor = d => pieceOf(d.piece)?.list.find(q => q.id === d.piece.split('/')[1]).on === 'floor', decorOn = id => L().decor.some(d => d.on === 'd' + id);
const surface = o => { while (o) { if (o.userData.decor) return 'd' + o.userData.decor; if (o.userData.furn) return o.userData.furn; if (o.userData.on) return o.userData.on; o = o.parent; } return ''; };
function movable(o) { while (o) { const u = o.userData; if (u.decor) return { t: 'decor', o, d: L().decor.find(d => d.id === u.decor) }; if (u.hit === 'wall' && u.id) return { t: 'photo', o, id: u.id }; if (u.hit === 'board' && u.id) return { t: 'fix', o: fixed.board, k: 'board' }; if (u.hit === 'box' && u.id) return { t: 'furn', o: furn.desk, k: 'desk' }; if (u.fix) return { t: 'fix', o, k: u.fix }; if (u.furn) return { t: 'furn', o, k: u.furn }; o = o.parent; } return null; }
const aim = (x, y) => { ray.setFromCamera(new T3.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam); return ray; };
let stay = false; // 连着点“转一下”时工具条不动，手指底下就一直是同一个按钮
function pickUp(m) { sel = m; stay = false; document.body.classList.toggle('lift', !!m && !arr); toolT = m && !arr ? performance.now() + 7000 : 0; mark?.removeFromParent(); mark = null; $('tool').hidden = !m; if (!m) return; mark = new T3.Box3Helper(new T3.Box3(), new T3.Color(K.css[night ? 'night' : 'day'][3])); mark.update = () => { mark.box.copy(bounds(sel.o)).expandByScalar(.04); }; scene.add(mark); $('tool').innerHTML = (m.t === 'photo' || m.t === 'fix' || m.d?.wall ? '' : btn('turn', _('转一下'))) + (m.t === 'photo' || m.t === 'furn' ? btn('back', _('放回原处')) : '') + btn('away', m.t === 'photo' ? _('收起照片墙') : _('收起来')); }
function toolAt() { if (stay) return; const b = mark.box, c = b.getCenter(new T3.Vector3()); pin($('tool'), ...scr(c.x, b.max.y, c.z), 1); }
function grab(e) { aim(e.clientX, e.clientY); for (const h of ray.intersectObjects([decorG, things, world, ...(away('toys') ? [] : [toys])], true)) { if (h.object.isSprite || h.object.material?.type === 'MeshBasicMaterial') continue; const m = movable(h.object); if (!m) return false; pickUp(m); const [x, y] = scr(...m.o.position.toArray()); held = { dx: e.clientX - x, dy: e.clientY - y }; try { cv.setPointerCapture(e.pointerId); } catch {} return true; } return false; }
function onWall(r) { const v = new T3.Vector3(), q = []; for (const [w, n, c] of [['x', new T3.Vector3(1, 0, 0), 3.93], ['z', new T3.Vector3(0, 0, 1), 3.43]]) if (r.ray.intersectPlane(new T3.Plane(n, c), v)) { const u = w === 'x' ? v.z : v.x, lo = w === 'x' ? -3 : -3.4, hi = 4.98, cu = Math.min(hi, Math.max(lo, u)), cy = Math.min(4.05, Math.max(.7, v.y)); q.push([Math.abs(cu - u) + Math.abs(cy - v.y), [w, cu, cy]]); } q.sort((a, b) => a[0] - b[0]); return q[0]?.[1]; }
const inside = k => { const b = bounds(furn[k]), f = furnAt(k), n = [f[0] + Math.max(0, -3.97 - b.min.x) - Math.max(0, b.max.x - 5.5), f[1] + Math.max(0, -3.47 - b.min.z) - Math.max(0, b.max.z - 5.5), f[2]]; L().furn[k] = n; setFurn(); };
// 落地的摆件也不伸到墙外面去
const tuck = (o, d) => { if (d.wall || d.on || !isFloor(d)) return; const b = bounds(o); d.x += Math.max(0, -3.97 - b.min.x) - Math.max(0, b.max.x - 5.5); d.z += Math.max(0, -3.47 - b.min.z) - Math.max(0, b.max.z - 5.5); setDecor(o, d); };
// 落地的家具每次转 90 度，总和墙平行；小摆件每次转 45 度，停在整档上
const EIGHTH = Math.PI / 4, nextTurn = (t, by) => { const n = Math.round(Math.PI * 2 / by); return (Math.floor(t / by + .01) + 1) % n * by; };
// 拖到左边或里面的墙跟前，正面自动朝屋里。只在刚靠过去的时候转，之后自己转成别的方向也留着。桌子本来就朝右
const FRONT = { shelf: 0, sofa: 0, cabinet: 0, desk: 1 }, facing = t => ((Math.round(t / (Math.PI / 2)) % 4) + 4) % 4, nearWalls = o => { const b = bounds(o); return [b.min.z < -3.17 && 0, b.min.x < -3.67 && 1].filter(w => w !== false); };
function faceIn(o, t, f) { const now = nearWalls(o), was = held.walls || now; held.walls = now; const came = now.filter(w => !was.includes(w)), dir = (facing(t) + f) % 4; return !came.length || now.includes(dir) ? t : (came[0] - f + 4) % 4 * Math.PI / 2; }
function drag(e) {
  if (held.at && !held.m && Math.hypot(e.clientX - held.at[0], e.clientY - held.at[1]) < 6) return; toolT = arr ? 0 : performance.now() + 7000;
  const r = aim(e.clientX - held.dx, e.clientY - held.dy), v = new T3.Vector3(), m = sel; held.m = 1; stay = false; if (!held.walls && (m.t === 'furn' || m.t === 'decor')) held.walls = nearWalls(m.o); if (m.t !== 'fix') document.body.classList.add('drag');
  if (m.t === 'furn') { if (!r.ray.intersectPlane(new T3.Plane(new T3.Vector3(0, 1, 0), 0), v)) return; L().furn[m.k] = [v.x, v.z, furnAt(m.k)[2]]; setFurn(); if (m.k in FRONT) { const f = furnAt(m.k); L().furn[m.k] = [f[0], f[1], faceIn(m.o, f[2], FRONT[m.k])]; setFurn(); } inside(m.k); follow(); }
  if (m.t === 'fix') return; if (m.t === 'photo') { const q = onWall(r); if (q) { L().photo[m.id] = q; follow(); } }
  if (m.t === 'decor') { const d = m.d; if (d.wall) { const q = onWall(r); if (q) { d.wall = q[0]; d.y = q[2]; d.x = d.z = 0; d[q[0] === 'x' ? 'z' : 'x'] = q[1]; } } else settle(d, r); setDecor(m.o, d); if (!d.wall && !d.on && isFloor(d)) { d.turn = faceIn(m.o, d.turn, 0); setDecor(m.o, d); } tuck(m.o, d); if (decorOn(d.id)) follow(); }
}
function settle(d, r) { // 落在哪个台面上，就记住那件家具，家具挪动时一起走
  const floor = isFloor(d), n = new T3.Vector3();
  if (!floor) for (const h of r.intersectObjects([world, ...decorG.children.filter(o => { const q = L().decor.find(x => x.id === o.userData.decor); return q !== d && !q.wall && !q.on && !decorOn(d.id) && isFloor(q); })], true)) { if (h.object.isSprite || h.object.material.type === 'MeshBasicMaterial') continue; n.copy(h.face.normal).transformDirection(h.object.matrixWorld); if (n.y < .85) continue; const p = [Math.min(5.3, Math.max(-3.8, h.point.x)), h.point.y, Math.min(5.3, Math.max(-3.35, h.point.z))]; if (p[1] > 4) continue; d.on = surface(h.object); [d.x, d.y, d.z] = unxf(d.on, p); if (d.y < .1 && !d.on) d.y = .01; return; }
  const v = new T3.Vector3(); if (r.ray.intersectPlane(new T3.Plane(new T3.Vector3(0, 1, 0), 0), v)) { const e = floor ? .5 : .2; d.on = ''; d.x = Math.min(5.5 - e, Math.max(-3.97 + e, v.x)); d.y = .01; d.z = Math.min(5.5 - e, Math.max(-3.47 + e, v.z)); }
}
function follow() { const m = spots(); for (const o of things.children) { const s = m.get(o.userData.id); if (s) { o.position.set(...s.p); o.rotation.set(...s.r); } } for (const o of decorG.children) setDecor(o, L().decor.find(d => d.id === o.userData.decor)); }
/* 平时长按也能搬：按住不动就拿起来，拖到哪里放在哪里；不用先进布置 */
function lift1(e) {
  // 小摆设比手指小：正中间没按到它，就看看旁边一圈
  const small = [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12], [0, 22]].map(([a, b]) => ({ clientX: e.clientX + a, clientY: e.clientY + b })).find(q => { const h = aim(q.clientX, q.clientY).ray && ray.intersectObjects([decorG, things, world], true).find(x => !x.object.isSprite && x.object.material?.type !== 'MeshBasicMaterial'); return h && movable(h.object)?.t === 'decor'; });
  if (small ? !grab({ ...small, pointerId: e.pointerId }) : !grab(e)) return false; if (small) { held.dx += e.clientX - small.clientX; held.dy += e.clientY - small.clientY; } held.at = [e.clientX, e.clientY]; tap = null; clearTimeout(tapT); document.body.classList.remove('names'); navigator.vibrate?.(12); const o = sel.o, s = o.scale.x; if (!calm && s === 1) pops.push({ o, t: .12, d: .3 });
  say(_(sel.t === 'fix' ? '它固定在墙上，搬不动，可以先收起来。' : '拿起来了，拖到喜欢的地方再松手。'), 4000); return true;
}
function letGo() { document.body.classList.remove('drag'); const m = held.m; held = null; if (m) { findBlocks(); keepLayout(); } }
function arrange(on) {
  arr = on; menu(false); if (!on) requestAnimationFrame(() => frame()); document.body.classList.toggle('arr', on); shut(); pickUp(null); $('tray').hidden = !on; if (!on) { layThings(); findBlocks(); say(_('摆好了，真像你的房间。'), 3000); return; }
  thumbs(); $('tray').innerHTML = `<div class="row" id="row"></div><div class="end"><span class="paint" role="group" aria-label="${_('墙的颜色')}">${PAINT.map(c => `<button data-a="paint" data-k="${c}" aria-label="${c ? _('墙色 {0}', c) : _('原来的墙色')}" aria-pressed="${L().paint === c}" style="background:${c || 'linear-gradient(135deg,var(--card) 46%,var(--hot) 46% 54%,var(--card) 54%)'}"></button>`).join('')}</span>${btn('reset', _('全部还原'))}${btn('ok', _('摆好了'), '', 'big')}</div>`;
  shelfRow(); frame(); say(_('都能拖，也都能收起来：点一下，再点“收起来”。'), 6000);
}
function snap(all, px = 160, pet, back) { // 用同一支画笔拍小照片：[名字, 东西, 是不是挂墙的]
  const s = new T3.Scene(), c = new T3.PerspectiveCamera(24, 1, .1, 60), k = new T3.DirectionalLight('#fff4e0', 2.4), size = R.getSize(new T3.Vector2()), pr = R.getPixelRatio(), out = {}; k.position.set(3, 5, 4); s.add(new T3.HemisphereLight('#fff', '#c9b8a6', 2.2), k); R.setPixelRatio(1); R.setSize(px, px, false);
  for (const [id, o0, wall] of all) { const o = o0.clone(); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.traverse(x => { if (x.isSprite || x.isPointLight || !pet && x.material?.type === 'MeshBasicMaterial') x.visible = false; }); s.add(o); const b = bounds(o), m = b.getCenter(new T3.Vector3()), r = b.getSize(new T3.Vector3()).length(), a = wall ? 0 : pet ? .35 : .6, far = back || (pet ? 2.1 : 2.5); c.position.set(m.x + Math.sin(a) * r * far, m.y + r * (pet ? .3 : .8), m.z + Math.cos(a) * r * far); c.lookAt(m); R.render(s, c); out[id] = cv.toDataURL('image/png'); s.remove(o); }
  R.setPixelRatio(pr); R.setSize(size.x, size.y, false); R.render(scene, cam); return out;
}
const thumbs = () => { for (const p of packs) if (p.open && !p.thumb) p.thumb = snap(p.open.list.map(q => [q.id, p.open.make(q.id), q.on === 'wall'])); };
function putPiece(piece) { const d = placePiece(piece); if (d) pickUp({ t: 'decor', o: decorG.children.find(c => c.userData.decor === d.id), d }); }
/* 每样东西有件数。摆满以后按钮上写“已摆出”，再点就带你去看，不再多出一件；有几件就一件一件轮着看 */
const outOf = piece => L().decor.filter(d => d.piece === piece), fullOf = piece => { const [pk, id] = piece.split('/'), p = packs.find(p => p.id === pk); return outOf(piece).length >= (p?.pet ? 1 : mostOf(piece, p?.open?.list.find(q => q.id === id)?.on)); };
const tally = () => $('row').querySelectorAll('[data-a=put]').forEach(b => { const n = outOf(b.dataset.k).length, full = fullOf(b.dataset.k); b.classList.toggle('full', full); b.querySelector('small').textContent = full ? _('已摆出') : n ? _('已摆 {0} 件', n) : ''; });
let seen1 = 0;
function showPiece(piece) {
  const all = outOf(piece).map(d => ({ d, o: decorG.children.find(c => c.userData.decor === d.id) })), out = all.filter(x => x.o); if (!all.length) return; if (!out.length) return say(_('它在收起来的家具上，把家具搬出来就能看到。'), 5000);
  const { d, o } = out[seen1++ % out.length], at = bounds(o).getCenter(new T3.Vector3()); lookTo(at, Math.max(still * 1.6, V.z)); if (arr) pickUp({ t: 'decor', o, d }); pops.push({ o, t: 0, d: .4 }); say(_('在这里，已经摆出来了。'), 3000);
}
function placePiece(piece) {
  if (fullOf(piece)) return void showPiece(piece); const D = L().decor; if (D.length >= MOST.all) return void say(_('摆得够满了，先收起来几件吧。')); const [pk, id] = piece.split('/'), on = packs.find(p => p.id === pk).open.list.find(q => q.id === id).on, d = { id: Math.max(0, ...D.map(x => x.id)) + 1, piece, on: '', x: 0, y: .01, z: 0, turn: on === 'wall' || on === 'floor' ? 0 : EIGHTH };
  if (on === 'wall') Object.assign(d, { wall: 'x', y: 1.6, z: -.8 }); else { let q = null; for (let i = 0; i < 80 && !q; i++) { const a = i * 2.4, r = .25 * Math.sqrt(i), x = 1.6 + Math.cos(a) * r, z = 3.2 + Math.sin(a) * r; if (freeAt(x, z)) q = [x, z]; } [d.x, d.z] = q || [1.6, 3.2]; }
  D.push(d); layDecor(); collect(); mood(); const o = decorG.children.find(c => c.userData.decor === d.id); tuck(o, d); findBlocks(); pops.push({ o, t: 0, d: .4 }); keepLayout(); return d;
}
const STORE = { desk: '桌子收起来了，待办还在，点菜单里的待办就能看到。', shelf: '书架收起来了，书还在，点菜单照样能读。', wall: '照片都收好了，一张没少，点菜单照样能看。', board: '便签都收好了，一张没少，点菜单照样能看。' };
const settled = () => { pickUp(null); setFurn(); layThings(); findBlocks(); keepLayout(); if (arr) shelfRow(); };
const PLAIN = { sofa: '沙发', desk: '桌子', lamp: '落地灯', plant: '盆栽', rug: '地毯', cabinet: '存储柜', table: '小桌', ledge: '墙上搁板', toys: '宠物的玩具' }, nameOf = k => PLAIN[k] ? _(PLAIN[k]) : nameOfPart(k);
/* 兑换：自成一段，和声音没有关系，不放行也不影响别的。只有用户自己输入了码，才请后台去取；取回来就拿在手上。同一间房用同一个码再取一次不会多扣，所以没回应时可以放心重来 */
const shopOpen = () => !!PRODUCT.shop && PRODUCT.selling && api.demo !== true, pause = ms => new Promise(r => setTimeout(r, ms));
let taking = 0;
async function take(code) {
  let last = { ok: false, why: 'net' }; const ask = () => api.redeem({ code }).catch(() => last).then(r => { if (r.ok || r.why !== 'net') return r; throw r; });
  const one = ask(), two = Promise.race([one.catch(() => pause(1500)), pause(12000)]).then(r => r?.why !== undefined ? r : ask());
  return Promise.race([Promise.any([one, two]).catch(() => last), pause(45000).then(() => last)]);
}
/* 兑换有没有被关掉：地址是空的，是装的时候关的；地址或程序被改过，是另一回事。两种都告诉用户怎么请 Muse 恢复，码不会用掉 */
let closed1 = '';
async function codeEntry() {
  let at = PRODUCT.shop; try { at = (await api.listKits({})).shop; } catch (e) { console.error(e); } closed1 = !at || !PRODUCT.shop ? 'off' : at !== PRODUCT.shop ? 'changed' : ''; if (closed1) return noCodes(); shut(); if (!arr) arrange(true); redeemRow();
}
const noCodes = () => { if (arr) { arrange(false); $('say').hidden = true; } panel('nocode'); };
const tampered = async () => { await askOrigin(); return origin?.state === 'changed' && origin.files.some(f => /server\/src\/(actions|privileged)\.ts$/.test(f)); };
const noCodePage = () => `<h2>${_('兑换码')}</h2>` + (closed1 === 'off' ? told('安装时兑换被关掉了，所以现在还不能用码。码没有用掉，房间里的东西也都在。想打开，就把这句话发给你的 Muse：', '打开我小房间的兑换：照它说明书里的办法打开，再构建一次。房间里的东西都不要动。') : told('这间房的程序被改过，兑换用不了。码没有用掉，房间里的东西也都在。想恢复，就把这句话发给你的 Muse：', '用最新的安装包把我的小房间原地更新一次，并打开兑换。房间里的东西都不要动。')) + `<p><small>${_('弄好以后重新打开房间，再输入兑换码。')}</small></p>` + btn('keep-name', _('知道了'), '', 'big');
function redeemRow() {
  $('row').innerHTML = `<form id="redeem"><input id="code" aria-label="${_('兑换码')}" placeholder="${_('兑换码 SJ-XXXX-XXXX-XXXX')}" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40"><button class="act big">${_('兑换')}</button>${btn('row', _('返回'), 'type="button"')}<p id="told" role="status">${_('码在哪间房用，东西就留在哪间房。')}</p></form>`; $('row').scrollLeft = 0; $('code').focus(); api.listKits({}).catch(() => {});
}
async function redeem(form) {
  const c = cleanCode($('code').value), go = form.querySelector('.big'), note = t => { if (form.isConnected) $('told').textContent = t; else say(t, 7000); };
  if (!c) { note(_('这个码好像抄错了，再对一遍。')); return $('code').focus(); } if (taking) return; taking = 1; go.disabled = true; go.textContent = _('正在取…'); note(_('一般几秒钟就好。')); const slow = setTimeout(() => note(_('这次有点慢，正在再试一次。')), 12000);
  const r = await take(c); clearTimeout(slow); if (!r.ok) taking = 0; go.disabled = !!r.ok; if (!r.ok) go.textContent = _('兑换');
  if (!r.ok && (r.why === 'off' || r.why === 'net' && await tampered())) { closed1 = r.why === 'off' ? 'off' : 'changed'; return noCodes(); }
  if (!r.ok) return note(WHY[r.why] ? _(WHY[r.why]) : r.why === 'net' ? _('兑换服务器没有回应。过一会儿用同一个码再试，不会多扣。') : _('没有取到，稍后再试。'));
  const had = !!typeHere(r.id); await takeIn(r.id); if (talents.some(x => x.id === r.id)) await keepSkill(r.id, { gone: 0 }); taking = 0; ui(); hearts(5);
  if (arr) { arrange(false); $('say').hidden = true; } await showPrize(r.id, r.name, had);
}
/* 领到东西的窗口：是什么、长什么样，马上用上，或者以后在哪里找。换风格、换宠物都能一键换回 */
const typeHere = id => (Object.entries({ pieces: packs, book: novels, skill: talents, room: kits, pet: zoo, odd }).find(([t, l]) => l.some(x => x.id === id && !x.pet)) || [''])[0];
const takeIn = async id => { await newKits(); await openPacks(); await openZoo(id); layDecor(); readBooks();  await readSkills(); };
const PRIZE = {
  room: ['房间风格', '现在换上', '以后点右下角的小房子，再点现在的风格名，随时能换。'], pieces: ['家具和摆件', '摆进房间', '以后点右下角的小房子，再点“布置”，它就在那一排里。'], book: ['书', '翻开看看', '它已经放在书架上，随时能翻。'], 
  pet: ['宠物', '换它来', '名字和亲密度都留着。以后在宠物那一页点“换一只宠物”，随时能换。'], skill: ['本领', '打开看看', '以后点宠物的名字，再点“本领”。要用 Muse 额度的，打开以后才会用。'], odd: ['新东西', '', '更新房间以后才能用。'] };
let prize = null;
async function roomPic(id) { const o = await kit(id), g = new T3.Group(), P = o.parts, f = new T3.Mesh(new T3.PlaneGeometry(9.5, 9), new T3.MeshStandardMaterial({ map: o.floor, roughness: .7 })); f.rotation.x = -Math.PI / 2; f.position.set(.75, .004, 1); g.add(f); for (const k of ['room', 'ledge', 'shelf', 'sofa', 'desk', 'lamp', 'plant', 'rug', 'cabinet', 'table']) if (P[k]) g.add(P[k].clone()); await inked(g); return snap([['a', g]], 420, false, 1.75).a; }
// 图案是慢慢读进来的，没读完就拍会是黑的
async function inked(o) { const t = new Set(); o.traverse(x => [x.material].flat().forEach(m => m?.map && t.add(m.map))); for (let i = 0; i < 50 && [...t].some(x => !x.image); i++) await pause(80); }
async function showPrize(id, name, had) {
  const type = typeHere(id), p = packs.find(x => x.id === id && x.open), z = { id, type, had, name, pic: '', step: '' };
  try {
    if (type === 'room') { z.pic = await roomPic(id); if (id === styleId) z.step = 'on'; } if (p) { const q = p.open.list[0]; const o = p.open.make(q.id); await inked(o); z.pic = snap([['a', o, q.on === 'wall']], 420).a; if (p.open.list.some(q => outOf(p.id + '/' + q.id).length)) z.step = 'out'; }
    if (type === 'pet') { z.pic = petFaces()[id]; if (id === kindOf()) z.step = 'on'; }
  } catch (e) { console.error(e); }
  const k = kits.find(x => x.id === id) || novels.find(x => x.id === id) || talents.find(x => x.id === id) || p || {}; z.name = type === 'pet' && PETS[id] ? tx(PETS[id].name) : type === 'book' && BOOKS[id] ? nameIn(BOOKS[id]) : type === 'skill' && ability(id) ? nameIn(ability(id)) : nameIn(p?.open?.list.length === 1 ? p.open.list[0] : k.name ? k : { name }); prize = z; ui(); panel('prize');
}
function prizePage() {
  const z = prize; if (!z) return ''; const [kind, go, where] = PRIZE[z.type] || PRIZE.odd, pic = z.pic ? `<img class="prize" alt="${esc(z.name)}" src="${z.pic}">` : `<p class="prize">${icon(ICONS[z.type === 'skill' ? 'cat' : 'shelf'], 72)}</p>`;
  if (z.step === 'done') return `<h2>${_('换好了')}</h2><p>${z.type === 'pet' ? _('名字和亲密度都没变。不喜欢的话，可以换回来。') : _('你的东西一样没少。不喜欢的话，可以换回来。')}</p>${btn('prize', _('就这样'), 'data-k="keep"', 'big')}${btn('prize', _('换回“{0}”', esc(z.wasName)), 'data-k="back"')}`;
  const act = z.step === 'on' ? '' : z.step === 'out' ? _('看看它在哪里') : go && _(go);
  return `<h2>${z.had ? _('你已经有了') : _('领到了')}</h2>${pic}<p><strong>${esc(z.name)}</strong><small>${_(kind)}</small></p>${z.step === 'on' ? `<p>${_('现在用的就是它。')}</p>` : ''}${act ? btn('prize', act, 'data-k="use"', 'big') : ''}${btn('prize', act ? _('以后再说') : _('知道了'), 'data-k="keep"', act ? '' : 'big')}<p><small>${_(where)}</small></p>`;
}
async function wearStyle(k) { if (flying) return false; pops = []; await furnishRoom(k); if (styleId !== k) return false; S.room.style = k; styled = Date.now(); tell(api.setRoom({ style: k })); return true; }
async function wearPet(k) { if (k === kindOf()) return true; styled = Date.now(); await changePet(k); if (kindOf() !== k) return false; tell(api.setRoom({ kind: k })); snd.meow(); cat.joy = 1.6; hearts(5); return true; }
let styled = 0, stuck1 = ''; // 打不开的那一套，不必一再去试
async function prizeClick(k) {
  const z = prize; if (!z) return shut(); if (k === 'keep') return shut();
  if (z.type === 'room' || z.type === 'pet') { const room = z.type === 'room', to = k === 'back' ? z.was : z.id, was = room ? styleId : kindOf(), wasName = room ? styleName(was) : tx(me().name); if (!await (room ? wearStyle(to) : wearPet(to))) return; if (k === 'back') { shut(); return say(_('换回来了，你的东西一样没少。')); } Object.assign(z, { step: 'done', was, wasName }); return panel('prize', true); }
  if (z.type === 'book') { list = false; book = z.id; page = null; return panel('shelf'); } if (z.type === 'skill') return panel('skills'); 
  const all = packs.find(x => x.id === z.id).open.list.map(q => z.id + '/' + q.id); shut(); if (z.step === 'out') return showPiece(all.find(x => outOf(x).length)); let d; for (const x of all) { const r = placePiece(x); if (!r) break; d = r; } if (!d) return;
  const at = bounds(decorG.children.find(c => c.userData.decor === d.id)).getCenter(new T3.Vector3()); lookTo(at, Math.max(still * 1.6, V.z)); sparks(at); say(_('放好了。按住它就能挪地方。'), 5000);
}

/* 储物间排在最前面，后面是可以摆进来的小东西和家具 */
function shelfRow() {
  const off = L().off || [], shots = off.length ? snap(off.filter(k => furn[k] || fixed[k] || k === 'toys').map(k => [k, furn[k] || fixed[k] || toys, k === 'board' || k === 'ledge'])) : {};
  $('row').innerHTML = (shopOpen() ? `<button class="code" data-a="redeem"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M4 10h16v10H4ZM3 6.5h18V10H3ZM12 6.5V20M12 6.500C8 6.500 7 2.500 9.500 2.500S12 6.500 12 6.500 12 2.500 14.500 2.500 16 6.500 12 6.500"/></svg>${_('兑换')}</button>` : '') + (off.length ? `<b>${_('储物间')}</b>` + off.map(k => `<button class="kept" data-a="bring" data-k="${k}">${shots[k] ? `<img alt="" src="${shots[k]}">` : '<i></i>'}${esc(nameOf(k))}</button>`).join('') + `<b>${_('添一件')}</b>` : '') + packs.filter(p => p.open).flatMap(p => p.open.list.filter(q => p.id === 'finds' ? S.out?.have.includes(q.id) : p.id !== 'love' && !p.pet || GIFTS.some(g => giftPiece(g) === p.id + '/' + q.id && (S.pet.got || []).includes(g.at))).map(q => `<button data-a="put" data-k="${esc(p.id)}/${esc(q.id)}"><img alt="" src="${p.thumb[q.id]}">${esc(nameIn(q))}<small></small></button>`)).join(''); tally(); $('row').scrollLeft = 0;
}
function arrClick(e) {
  const b = e.target.closest('button'); if (!b) return; const { a, k } = b.dataset, l = L(), m = sel;
  if (a === 'put') putPiece(k); if (a === 'redeem') return codeEntry(); if (a === 'row') return shelfRow(); if (a === 'bring') { l.off = (l.off || []).filter(x => x !== k); settled(); const o = furn[k] || fixed[k]; if (o) pops.push({ o, t: 0, d: .45, y: 1 }); if (furn[k]) pickUp({ t: 'furn', o, k }); } if (a === 'ok') arrange(false); if (a === 'paint') { l.paint = k; walls(); keepLayout(); $('tray').querySelectorAll('[data-a=paint]').forEach(x => x.setAttribute('aria-pressed', x.dataset.k === k)); }
  if (a === 'reset') { if (b.dataset.sure) { Object.assign(l, { furn: {}, photo: {}, decor: STARTER.map(d => ({ ...d })), paint: '', view: 0, off: [] }); pickUp(null); setFurn(); layThings(); walls(); windowView(); findBlocks(); keepLayout(); arrange(true); } else { b.dataset.sure = 1; b.textContent = _('再点一次，全部还原'); } }
  if (!m) return; if (a === 'turn') { if (m.t === 'furn') { const f = furnAt(m.k); l.furn[m.k] = [f[0], f[1], (f[2] + Math.PI / 2) % (Math.PI * 2)]; setFurn(); inside(m.k); follow(); } else if (m.d.wall) return; else { m.d.turn = nextTurn(m.d.turn, isFloor(m.d) ? Math.PI / 2 : EIGHTH); setDecor(m.o, m.d); tuck(m.o, m.d); follow(); } stay = true; if (!arr) toolT = performance.now() + 7000; findBlocks(); keepLayout(); }
  if (a === 'back') { stay = false; if (m.t === 'furn') { delete l.furn[m.k]; setFurn(); follow(); } else { delete l.photo[m.id]; follow(); } findBlocks(); keepLayout(); }
  if (a === 'away') {
    if (m.t === 'decor') { for (const d of l.decor) if (d.on === 'd' + m.d.id) { [d.x, , d.z] = xf(d.on, [d.x, d.y, d.z]); d.y = .01; d.turn += m.d.turn; d.on = ''; } l.decor = l.decor.filter(d => d !== m.d); say(_(arr ? '收起来了，点下面那一排里的它就能再摆出来。' : '收起来了，点菜单里的“布置”，再点它就能摆出来。'), 6000); }
    else { const k = m.t === 'photo' ? 'wall' : m.k; l.off = [...(l.off || []).filter(x => x !== k), k]; say(_(STORE[k] || (arr ? '收进储物间了，点下面的储物间就能拿回来。' : '收进储物间了，点菜单里的“布置”就能拿回来。')), 6000); }
    settled();
  }
}

/* ---------- 第一次开门：先选小猫还是小狗，再起名字 ---------- */
let faces = null;
// 给两只各拍一张坐着的照片；拍的时候借用房间里那一只的身体，拍完换回来
function petFaces() {
  faces ||= {}; const miss = Object.keys(PETS).filter(k => !faces[k]); if (!miss.length) return faces; const was = cat.kind, keep = [cat.w, cat.z, cat.joy, cat.eat, cat.wT, cat.zT, cat.trick]; Object.assign(cat, { w: 0, z: 0, wT: 0, zT: 0, joy: 0, eat: 0 });
  for (const k of miss) { bePet(k); pose(1, 0); Object.assign(faces, snap([[k, cat.g]], 320, true)); }
  bePet(was); [cat.w, cat.z, cat.joy, cat.eat, cat.wT, cat.zT, cat.trick] = keep; pose(1, 0); return faces;
}
/* 换成另一只：名字、亲密度、领过的礼物都不动 */
async function changePet(kind) { S.room.kind = kind; bePet(kindOf()); petToy(); snd.pet(me().sound || CAT_SOUND); if (styleId === 'nest') await furnishRoom('nest'); ui(); stir(1500); }
const petCards = now => { const f = petFaces(); return `<div class="pets" role="group" aria-label="${_('选宠物')}">${Object.keys(PETS).map(k => `<button type="button" data-pet="${esc(k)}"${now ? ` aria-pressed="${k === now}"` : ''}><img alt="" src="${f[k]}">${esc(tx(PETS[k].name))}</button>`).join('')}</div>`; };
// 第一次布置好以后问一次日历。选了就不再问；没选就关掉的，下次打开待办盒时再问
function askCal(then) {
  const H = $('hello'); H.innerHTML = `<form id="names"><h2>${_('接上手机日历？')}</h2><p>${_('要不要把手机日历接进来，和待办排在一起？只读，不会改你的日历，每次读会用一点 Muse 额度。')}</p><p><small>${_('内容只存在这间房里。以后随时能在待办盒里改。')}</small></p><button class="act big">${_('好')}</button><button type="button" class="act" data-a="no">${_('先不用')}</button></form>`; H.hidden = false;
  const done = async on => { H.hidden = true; calAsked(); then(); if (on) { const r = await tell(api.setCalendar({ on: 1, day: day() })); if (r) { cal = r; if (cal.busy) wake(); again(); } } };
  $('names').onsubmit = e => { e.preventDefault(); done(true); }; $('names').onclick = e => { if (e.target.closest('[data-a=no]')) done(false); };
}
// 刚装好、墙上还空着，日历之后问一次要不要挂第一张照片。选照片的画面取消了，这张卡还在；照片打不开就在卡上说，可以再选
// 刚装好的这几步走到哪里，记在这台设备上：选照片时手机可能把页面收掉，回来接着走。走完或跳过就清掉，不再自己出现
const STEP = 'shijian-first'; let onePic = null, skipCard = null; // skipCard：按 Esc 时怎么离开眼前这张卡
const whenFree = then => { if (open || arr || flying || !$('menu').hidden || !$('hello').hidden) return setTimeout(whenFree, 1500, then); then(); };
function askPhoto(hi, call) {
  const next = () => tour(call), later = () => { keep1(STEP, 'tour'); setTimeout(whenFree, 3500, next); }; if (at('wall').length || away('wall')) { hi(); return later(); } keep1(STEP, 'photo'); const H = $('hello'), pick = _('好，选一张照片'); let off = false, busy = false;
  H.innerHTML = `<form id="names"><h2>${_('挂上第一张照片？')}</h2><p>${esc(_('挑一张你喜欢的，{0}帮你挂到墙上。', petName()))}</p><p id="picbad" role="status"></p><button class="act big">${pick}</button><button type="button" class="act" data-a="no">${_('以后再说')}</button><p><small>${esc(_('以后想挂，点右下角的小房子，再点“{0}”。', nameOfPart('wall')))}</small></p></form>`; H.hidden = false;
  const b = H.querySelector('.big'), bad = $('picbad'), close = () => { off = H.hidden = true; skipCard = null; }, wait1 = on => { busy = b.disabled = on; b.textContent = on ? _('正在收照片…') : pick; };
  $('names').onsubmit = e => { e.preventDefault(); if (!busy) $('onefile').click(); }; $('names').onclick = e => { if (e.target.closest('[data-a=no]')) skipCard?.(); }; skipCard = () => { close(); hi(); if (!busy) later(); };
  onePic = async f => {
    if (busy || off) return; const fail = t => { wait1(false); if (!off) return bad.textContent = t; say(t); later(); }; wait1(true); bad.textContent = ''; let photo; try { photo = await whole(f); } catch (e) { console.error(e); return fail(_('这张照片打不开，换一张试试。')); }
    const ok = await drop({ photo }, { words: _('挂好了，就在这里。'), first: () => { keep1(STEP, 'tour'); if (!off) { close(); hi(); } }, then: p => showSpot(p, next) }); if (!ok) fail(_('刚才没有存上，再试一次。'));
  };
}
/* 镜头推近看一眼刚挂好的照片，两秒后直接接着带看：不退回全景，也不等宠物走回去。这时用户打开了别的，就等他关上 */
function showSpot(p, then) { lookTo(p, near() * 1.7, .34); setTimeout(whenFree, 2000, then); }
/* 带看的最后一处：把自带的另外两种风格换给他看，再换回来。只是给看，不存；中途离开也会换回原来那套。家具和东西的位置存在布局里，换风格不碰它 */
function showStyles(tell1) {
  const home = styleId, nap = ms => new Promise(r => setTimeout(r, ms)); let on = true; const wear = async k => { while (flying) await nap(300); if (styleId === k) return; pops = []; styled = Date.now(); await furnishRoom(k); };
  const run = (async () => { await nap(2600); for (const k of OWN.filter(k => k !== home).slice(0, 2)) { if (!on) return; await wear(k); if (!on) return; if (styleId === k) tell1(_('这是“{0}”。', styleName(k))); await nap(3200); } if (!on) return; await wear(home); tell1(_('换回来了，你的东西一样没少。')); })().catch(e => console.error(e));
  return async () => { on = false; await run; await wear(home); };
}
/* 带着看一圈：镜头走近，一处说一两句，只看不用动手。刚装好时接在第一张照片后面，以后从宠物的面板里再看 */
const TOUR = { files: () => _('你的 Muse 里有一块存文件的地方，就是这个柜子。照片、视频、文档都能放进来，随时打开看，也能下载。'), shelf: () => _('这里有{0}，每天翻好一页给你看。喜欢的可以收藏，看不懂的可以请 Muse 讲一讲。', shelf().slice(0, 4).map(titleOf).join(LANG === 'en' ? ', ' : '、')), board: () => _('想到什么，写一张便签贴在这里。也可以贴一个网址，Muse 会帮你看看里面写什么。'), box: () => _('要办的事放进这个盒子，可以写上日子。账单、请帖拍张照，Muse 会帮你把日期记下来。'), skin: () => _('同一间房可以换成别的样子，你的东西一样不少。想换的时候，点右下角的小房子，再点“{0}”。', styleName(styleId)) };
function tour(then) {
  const H = $('hello'), stops = Object.keys(TOUR).filter(k => !away(HOME[k])); let n = -1, t0 = 0, disk = '', undress = null; shut(); menu(false); if (!stops.length) { keep1(STEP, ''); return then?.(); }
  const end = () => { undress?.(); skipCard = null; keep1(STEP, ''); H.hidden = true; H.classList.remove('tour'); delete document.body.dataset.tour; glide({ z: still, ...HOMEV() }); say(_('想再看一遍，点右下角的小房子，再点“{0}”。', petName()), 6000); if (then) setTimeout(whenFree, 6500, then); };
  const room1 = () => { const o = $('disk'); if (o) o.textContent = disk; }, next = () => {
    if (++n >= stops.length) return end(); const k = stops[n], last = n === stops.length - 1; t0 = performance.now(); sayT = 0; const skin = k === 'skin';
    H.innerHTML = `<form id="names"><small>${n + 1} / ${stops.length}</small><h2>${esc(skin ? _('换个样子') : nameOfPart(k))}</h2><p>${esc(TOUR[k]())}</p>${k === 'files' ? '<p id="disk"></p>' : skin ? '<p id="dress" role="status"></p>' : ''}<div>${last ? '' : `<button type="button" class="act" data-a="no">${_('跳过')}</button>`}<button class="act big">${last ? _('知道了') : _('下一个')}</button></div></form>`; H.classList.add('tour'); H.hidden = false; room1(); document.body.dataset.tour = k; if (n) H.querySelector('.big').focus({ preventScroll: true });
    if (skin) { keep1(STEP, ''); undress = showStyles(t => { const o = $('dress'); if (o) o.textContent = t; }); lookTo(new T3.Vector3(.7, 1.6, 1), still, .36); if (!isOut() && !flying) queue(...walk(1.35, 1.15, 2.4), wait(2, () => { cat.look = FACE(); cat.joy = 1; })); } else lookTo(new T3.Vector3(...LOOK[k]()), near() * 1.25, .3); if (!skin && !isOut() && !flying) queue(...walk(...(k === 'files' ? [4, .2] : near2(k)), 2.4), wait(2, () => { cat.look = FACE(); cat.joy = 1; }));
    $('names').onsubmit = e => { e.preventDefault(); if (performance.now() - t0 > 450) next(); }; $('names').onclick = e => { if (e.target.closest('[data-a=no]')) end(); }; // 手抖连点两下，不会漏看一处；宠物站在柜子左边，不挡住它
  }; skipCard = end; keep1(STEP, then ? 'tour' : ''); next();
  api.listFiles({}).then(r => { if (r.free) disk = _('现在还有 {0} 可用。', sizeOf(r.free)); room1(); }).catch(() => {});
}
async function hello(first, chosen, swap) { // swap：只换宠物，不碰名字；否则是起名或改名
  await openZoo();
  const H = $('hello'); H.hidden = false;
  if (first && !chosen) { H.innerHTML = `<form id="names"><h2>${_('搬进来了')}</h2><p>${_('谁来当你的管家？')}</p>${petCards()}</form>`; $('names').onsubmit = e => e.preventDefault(); $('names').onclick = async e => { const b = e.target.closest('[data-pet]'); if (!b) return; await changePet(b.dataset.pet); await hello(true, b.dataset.pet); $('rn').focus(); }; return; }
  let kind = chosen || kindOf(); const eg = () => _('比如 {0}', tx(PETS[kind].eg || PETS.cat.eg));
  H.innerHTML = `<form id="names"><h2>${first ? _('起个名字') : swap ? _('换一只宠物') : _('改名字')}</h2><p>${first ? _('给它们起个名字吧，以后也能改。') : swap ? _('名字和亲密度都留着。') : ''}</p><div${swap ? ' hidden' : ''}><label for="rn">${_('这间房叫什么')}</label><input id="rn" maxlength="24" value="${esc(S.room.roomName)}" placeholder="${_('比如 小满的房间')}"><label for="pn">${_('它叫什么')}</label><input id="pn" maxlength="16" value="${esc(S.room.petName)}" placeholder="${esc(eg())}"></div>${swap ? petCards(kind) : ''}<button class="act big">${first ? _('开门') : _('好了')}</button>${first ? `<button type="button" class="act" data-a="repick">${_('重新选')}</button>` : `<button type="button" class="act" data-a="no">${_('返回')}</button>`}</form>`; if (!first) skipCard = () => { H.hidden = true; skipCard = null; };
  $('names').onclick = e => { if (e.target.closest('[data-a=repick]')) return hello(true); if (e.target.closest('[data-a=no]')) return skipCard?.(); const b = e.target.closest('[data-pet]'); if (!b) return; kind = b.dataset.pet; $('names').querySelectorAll('[data-pet]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('pn').placeholder = eg(); };
  $('names').onsubmit = async e => { e.preventDefault(); const hi = () => { say(_('我是{0}。东西丢给我就好，记得每天摸摸我。', S.room.petName), 9000); snd.meow(); cat.joy = 1.6; hearts(5); }, x = { roomName: $('rn').value.trim() || S.room.roomName || _('小房间'), petName: $('pn').value.trim() || S.room.petName || _('管家'), kind }, other = kind !== kindOf(), renamed = $('rn').value.trim() && x.roomName !== S.room.roomName, called = x.petName !== S.room.petName; skipCard = null; if (!first) shut(); if (first) x.ver = PRODUCT.version; Object.assign(S.room, x); H.hidden = true; if (other || first) await changePet(kind); else ui(); again(); await tell(api.setRoom(x)); const call = () => { if (renamed && api.demo !== true) panel('called'); }; if (first) { const go = () => askPhoto(hi, call); return cal.on || S.room.calask === '1' ? go() : askCal(go); } if ((other || called) && !isOut()) { snd.meow(); cat.joy = 1.6; hearts(5); say(other ? _('名字和亲密度都没变。不喜欢的话，可以换回来。') : _('好，以后我就叫{0}。', S.room.petName), 6000); } call(); }; if (!first && !swap) $('pn').focus();
}
const tell = async p => { try { return await p; } catch (e) { say(_('刚才没有存上，再试一次。')); console.error(e); return null; } };

/* ---------- 宠物：走动、摸头、喂食、搬东西 ---------- */
const NEAR = j => { const p = j.end; if (j.it.to === 'box') { const [x, , z] = xf('desk', [-2.15, 0, .35]); return [clampX(x), clampZ(z)]; } return p.x < -3.8 ? [j.it.to === 'board' ? -1.75 : -2.5, clampZ(p.z)] : [clampX(p.x), -1.9]; }, clampX = x => Math.min(5, Math.max(-3.4, x)), clampZ = z => Math.min(5, Math.max(-2.9, z));
// 能走的地方：避开家具，脚下的路也不穿过家具
let blocks = []; const bounds = o => { const b = new T3.Box3(), t = new T3.Box3(); o.updateMatrixWorld(true); o.traverse(c => { if (c.isMesh && c.material.type !== 'MeshBasicMaterial') { c.geometry.boundingBox || c.geometry.computeBoundingBox(); b.union(t.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld)); } }); return b; };
const findBlocks = () => { blocks = [...Object.entries(furn).filter(([k]) => k !== 'rug' && !away(k)).map(e => bounds(e[1])), ...decorG.children.filter(o => o.position.y < .1).map(bounds), bounds(bowl)].map(b => [b.min.x - .42, b.max.x + .42, b.min.z - .42, b.max.z + .42]); };
const freeAt = (x, z) => x > -3.3 && x < 5 && z > -2.8 && z < 5 && !blocks.some(b => x > b[0] && x < b[1] && z > b[2] && z < b[3]), clear = (a, b) => { for (let i = 1; i <= 16; i++) if (!freeAt(a[0] + (b[0] - a[0]) * i / 16, a[1] + (b[1] - a[1]) * i / 16)) return false; return true; };
function stroll() { const p = cat.g.position, me = [p.x, p.z], ok = freeAt(...me); for (let i = 0; i < 40; i++) { const q = [-3.3 + Math.random() * 8.3, -2.8 + Math.random() * 7.8]; if (ok ? clear(me, q) && Math.hypot(q[0] - me[0], q[1] - me[1]) > .8 : freeAt(...q)) return q; } return null; } 
/* 找一条绕开家具的路。点到的地方走不到，就走到离它最近、走得到的一格 */
function route(x, z) {
  const G = .28, NX = 29, NZ = 28, X = i => -3.25 + i * G, Z = j => -2.75 + j * G, free = Array.from({ length: NX * NZ }, (_, c) => freeAt(X(c % NX), Z(c / NX | 0))), p = cat.g.position, near = (a, b, ok) => { let best = -1, d = 1e9; for (let c = 0; c < free.length; c++) if (ok[c]) { const q = (X(c % NX) - a) ** 2 + (Z(c / NX | 0) - b) ** 2; if (q < d) { d = q; best = c; } } return best; };
  const from = near(p.x, p.z, free); if (from < 0) return []; const prev = { [from]: from }, q = [from]; for (let h = 0; h < q.length; h++) { const c = q[h], i = c % NX, j = c / NX | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const m = i + a, n = j + b, k = n * NX + m; if (m < 0 || n < 0 || m >= NX || n >= NZ || !free[k] || k in prev || (a && b && !(free[j * NX + m] && free[n * NX + i]))) continue; prev[k] = c; q.push(k); } }
  const to = near(x, z, free.map((v, c) => v && c in prev)), line = [[X(to % NX), Z(to / NX | 0)]]; for (let c = to; c !== from; c = prev[c]) line.unshift([X(prev[c] % NX), Z(prev[c] / NX | 0)]); if (freeAt(x, z) && clear(line.at(-1), [x, z])) line.push([x, z]);
  const out = []; let at = [p.x, p.z]; for (let i = 0; i < line.length;) { let j = line.length - 1; while (j > i && !clear(at, line[j])) j--; out.push(at = line[j]); i = j + 1; } return out;
}
let acts = [], act = null, rest = 5; const walk = (x, z, v) => route(x, z).map(q => goTo(...q, v));
const goTo = (x, z, v = 1.25) => ({ go: [x, z], v }), wait = (s, f) => ({ s, f });
const queue = (...a) => { cat.hold = 0; if (act && !act.keep) act = null; acts = acts.filter(x => x.keep); acts.push(...a); cat.zT = 0; };
function live(dt, T) {
  if (!cat.g.visible) return;
  if (!act) { act = acts.shift(); if (act) { act.t = 0; act.f?.(); } else { cat.wT = 0; if (!arr) rest -= dt; if (rest < 0 && !calm && !lite && !trans) { const q = stroll(), nap = night && Math.random() < .4; if (q) acts.push(goTo(...q)); if (!nap && levelOf(S.pet.love) > 1 && Math.random() < .08) doTrick(); if (nap) acts.push(wait(18, () => { cat.zT = 1; }), wait(.5, () => { cat.zT = 0; })); rest = 4 + Math.random() * 7; } } }
  if (act) { act.t += dt; const p = cat.g.position; if (act.go) { const dx = act.go[0] - p.x, dz = act.go[1] - p.z, d = Math.hypot(dx, dz), s = act.v * dt; if (d <= s || calm) { p.x = act.go[0]; p.z = act.go[1]; done(); } else { p.x += dx / d * s; p.z += dz / d * s; cat.wT = 1; cat.look = Math.atan2(dx, dz); } } else if (act.t >= act.s) done(); else cat.wT = 0; }
  p2(dt); function done() { const a = act; act = null; a.then?.(); }
}
function p2(dt) { const p = cat.g.position, q = unxf('rug', [p.x, 0, p.z]); p.y = !away('rug') && Math.hypot(q[0] - 1.35, q[2] - 1.15) < 1.75 ? .06 : .02; if (cat.wT === 0 && !flying && !act) cat.look = cat.zT ? 1.25 : FACE(); if (cat.trick >= 0 && me().trick.turn) { cat.g.rotation.y += dt * 9; cat.wT = 1; } else if (cat.look !== null) { let d = cat.look - cat.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); cat.g.rotation.y += d * (1 - Math.exp(-dt * 9)); } }
/* ---------- 出门 ---------- 
   在外面的时候身体藏起来，毯子上立一张字条；叫一声、丢东西进来或者点它要做的事，它马上从门口跑回来 */
const minNow = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }, isOut = () => S.out && !S.out.home; let trans = '', card = null, touched = 0;
const backWhen = () => { const b = S.out.back; return b < 690 ? 0 : b < 810 ? 1 : b < 1080 ? 2 : b < 1200 ? 3 : 4; }, noteSays = () => _(['我出去走走，上午就回来。', '我出去走走，中午回来。', '我出去走走，下午回来。', '我出去走走，傍晚回来。', '我出去走走，晚一点回来。'][backWhen()]);
const cardAt = () => away('rug') ? [1.35, 1.15] : (([x, , z]) => [x, z])(xf('rug', [1.35, 0, 1.15]));
function vanish() {
  const [x, z] = cardAt(), lines = [_('出去走走'), _(['上午回来', '中午回来', '下午回来', '傍晚回来', '晚点回来'][backWhen()])], t = paper(512, 360, g => { g.fillStyle = '#fff8e6'; g.fillRect(0, 0, 512, 360); g.strokeStyle = '#c0703a'; g.lineWidth = 12; g.strokeRect(16, 16, 480, 328); g.fillStyle = '#1d120c'; g.textAlign = 'center'; g.font = `900 ${LANG === 'en' ? 62 : 112}px "Kaiti SC","KaiTi","PingFang SC","Microsoft YaHei",sans-serif`; lines.forEach((s, i) => g.fillText(s, 256, 160 + i * 128, 460)); });
  trans = ''; acts = []; act = null; cat.trick = -1; cat.wT = cat.zT = cat.joy = 0; cat.g.visible = shade.visible = false; cat.g.position.set(x, .06, z); card?.removeFromParent(); const p = el(new T3.PlaneGeometry(1.7, 1.2), new T3.MeshStandardMaterial({ map: t, color: '#b9a98a', roughness: .9, side: T3.DoubleSide })), b = el(new T3.PlaneGeometry(1.7, 1.2), mat('#f1e3c2', { side: T3.DoubleSide })); p.position.set(0, .55, .24); p.rotation.x = -.4; b.position.set(0, .55, -.24); b.rotation.x = .4; card = grp(p, b); card.position.set(x, .07, z); card.rotation.y = Math.PI / 4; card.userData.hit = 'cat'; scene.add(card); hits.push(card); tags(); stir(1500);
}
function appear() { hits = hits.filter(o => o !== card); card?.removeFromParent(); card = null; cat.g.visible = shade.visible = true; }
function leave() { trans = 'go'; say(_('我出去走走，很快回来。'), 3500); acts = []; act = null; cat.zT = 0; acts.push(...walk(-2.75, DOORZ, 1.5), wait(.5, () => { cat.look = -Math.PI / 2; }), { ...goTo(-4.5, DOORZ, 1.3), then: vanish }); }
/* 从门口进来。called 是被叫回来的：走到面前就直接讲 */
function enter(called) { appear(); cat.g.position.set(-4.5, .02, DOORZ); cat.g.rotation.y = Math.PI / 2; trans = 'back'; acts = []; act = null; const q = away('rug') ? [1.35, 1.15] : cardAt(); acts.push(wait(.35), goTo(-2.75, DOORZ, called ? 2.4 : 1.4), ...[0].map(() => ({ s: 0, f: () => { acts.unshift(...walk(...q, called ? 2.8 : 1.5)); } })), { ...wait(.6), then: () => { cat.joy = 1.4; hearts(4); snd.meow(); tags(); if (called) { if (!open && !arr && !flying) panel('find'); } else say(_('我回来了！有东西给你看，点我。'), 9000); } }); if (called) say(_('来了来了！'), 2500); stir(3000); }
async function stepOut(act1) { let r; try { r = await api.outing({ act: act1, day: day(), min: minNow() }); } catch (e) { console.error(e); return null; } const was = isOut(); S.out = r.out; return { was, now: isOut() }; }
async function callHome() { if (!isOut()) return; S.out = { ...S.out, home: 1 }; const hid = !cat.g.visible; if (hid) enter(true); else { trans = ''; acts = []; act = null; } await stepOut('call'); if (open === 'find') again(); if (!hid) { cat.joy = 1.2; say(_('来了来了！'), 2500); } }
async function sendOut() { shut(); const r = await stepOut('go'); if (r?.now && !r.was) leave(); else if (r) say(_('今天已经出去过了。'), 3000); }
setInterval(async () => { if (!S.room.roomName || open || arr || flying || trans || act || document.hidden || !$('hello').hidden || !$('menu').hidden || performance.now() - touched < 15000) return; const o = S.out, D = day(), m = minNow(); if (o.home ? S.room.roam === '0' || o.day >= D : D === o.day && m < o.back) return; const r = await stepOut('look'); if (!r || r.was === r.now) return; r.now ? leave() : enter(false); }, 20000);
addEventListener('pointerdown', () => { touched = performance.now(); }, true);
/* 不在墙上的那张，要用时再取 */
async function bringOld(id) { try { const { items } = await api.listShots({ id }); if (!items.length) { S.out.kind = 'story'; } else if (!S.items.some(i => i.id === id)) { S.items.push(items[0]); S.items.sort((a, b) => a.id - b.id); } if (open === 'find') again(); } catch (e) { console.error(e); } }
const seenFile = new Map(); async function fileBlob(f) { const { urls, blob } = await api.openFile({ id: f.id }), bits = blob ? [blob] : []; for (const u of urls) { const r = await ownPiece(u); if (!r.ok) throw Error('HTTP ' + r.status); bits.push(await r.blob()); } return new Blob(bits, { type: TYPES[extOf(f.name)] || f.type }); }
function foundFile(id) {
  const e = seenFile.get(id); if (!e) { seenFile.set(id, {}); (async () => { if (!cab) await readFiles(); const f = cab.files.find(x => x.id === id), e = seenFile.get(id); if (!f) e.bad = 1; else try { e.f = f; e.src = URL.createObjectURL(e.blob = await fileBlob(f)); } catch (x) { console.error(x); e.bad = 1; } if (open === 'find') again(); })(); }
  return `<h2>${_('我在家里翻到一张旧照片')}</h2>${e?.src ? `<img class="found" alt="${esc(e.f.name)}" src="${e.src}"><p><small>${esc(_('{0}放进来的', new Date(e.f.at).toLocaleDateString(TAG[LANG], { year: 'numeric', month: 'long', day: 'numeric' })))}</small></p>${btn('hangfile', _('挂上墙'), `data-k="${id}"`, 'big')}` : `<p class="sheet">${e?.bad ? _('这张照片打不开，换一张试试。') : _('正在打开…')}</p>`}`;
}
/* 它带回来的东西先叼在嘴里，点了它才放下 */
let mouthful = null, mouthKey = '', mouthAsk = '';
function holdStep() {
  const o = S.out, key = o && o.home && !o.seen && cat.g.visible && !bring && !cat.hold && !cat.eat && !flying && (o.kind === 'old' || o.kind === 'thing') ? o.kind + o.ref + o.day : '';
  if (key !== mouthKey) { mouthful?.removeFromParent(); mouthful = null; mouthKey = key; if (key) loadMouth(key, o); } if (mouthful && mouthful.parent !== (cat.rig ? cat.g : cat.head)) inMouth(mouthful);
}
const inMouth = o => { (cat.rig ? cat.g : cat.head).add(o); o.position.set(...(cat.rig ? [0, .75, .8] : cat.kind === 'dog' ? [0, -.27, .66] : [0, -.2, .56])); };
async function loadMouth(key, o) {
  let g = null; try {
    if (o.kind === 'thing') { const p = packs.find(p => p.id === 'finds'); if (p?.open?.list.some(q => q.id === o.ref)) { const m = p.open.make(o.ref), b = bounds(m).getSize(new T3.Vector3()); m.scale.multiplyScalar(.42 / Math.max(b.x, b.y, b.z, .1)); m.position.y -= .12; g = grp(m); } }
    else { let t, r = 1; if (o.ref[0] === 'f') { const src = Object.values((await api.getThumbs({ ids: [o.ref.slice(1)] })).thumbs)[0]; if (src) { t = texture(src); r = await shapeOf(src); } } else { const id = +o.ref; if (!S.items.some(i => i.id === id)) await bringOld(id); const it = S.items.find(i => i.id === id); if (it?.to === 'wall') { const e = await picOf(id); r = e.r || 4 / 3; if (e.src) { t = texture(e.src); } } else if (it) t = noteTex(it); }
      if (t) { r = Math.min(1.8, Math.max(.6, r)); const w = .56 * Math.sqrt(r), h = .56 / Math.sqrt(r); g = grp(put(el(boxGeo(w + .07, h + .07, .02, .008), mat('#fffaf0')), 0, 0, 0), put(el(new T3.PlaneGeometry(w, h), new T3.MeshStandardMaterial({ map: t, roughness: .8 })), 0, 0, .013)); g.rotation.x = -.2; } }
  } catch (e) { console.error(e); } if (g && mouthKey === key) { g.traverse(x => { x.userData.hit = ''; }); mouthful = g; inMouth(g); stir(); }
}
/* 它带回来的：旧照片或旧便签、小收藏、故事、笑话、一首诗 */
function poemOf(n) { const L1 = LANG === 'en' ? ['sonnets-full', 'sonnets'] : ['tang', 'song'], all = L1.filter(b => BOOKS[b]).slice(0, LANG === 'en' ? 1 : 2).flatMap(b => BOOKS[b].e.map((e, i) => [b, i, e[2].join('').length]).filter(x => LANG === 'en' || x[2] <= 60)); const [b, i] = all[(n * 37 + 11) % all.length]; return { b, i, e: bookIn(b).e[i] }; }
function findPage() {
  const o = S.out, n = +o.ref || 0, P = x => `<p class="tale">${esc(x).replace(/\n/g, '<br>')}</p>`, tale = (list, i) => list[i % list.length], own = me();
  if (o.kind === 'old') { if (o.ref[0] === 'f') return foundFile(o.ref.slice(1)); const i = S.items.find(x => x.id === n); if (!i) { bringOld(n); return `<h2>${_('我在家里翻到一张旧照片')}</h2><p class="sheet">${_('正在打开…')}</p>`; } if (i.to === 'wall' && !pics.get(n)?.src) picOf(n).then(() => { if (open === 'find') again(); }); { const d = new Date(i.at + 'T00:00:00').toLocaleDateString(TAG[LANG], { year: 'numeric', month: 'long', day: 'numeric' }); return `<h2>${_(i.to === 'wall' ? '我在家里翻到一张旧照片' : '我在家里翻到一张旧便签')}</h2>${i.to === 'wall' ? `<img class="found" alt="${esc(i.title || i.text || _('照片'))}" src="${esc(pics.get(i.id)?.src || '')}">` : ''}${i.title || i.text ? P(i.title || i.text) : ''}<p><small>${esc(_('{0}放进来的', d))}</small></p>${i.to === 'wall' && i.up === 0 ? btn('hang', _('挂上墙'), `data-i="${i.id}"`, 'big') : ''}`; } }
  if (o.kind === 'thing') { const p = packs.find(p => p.id === 'finds'), q = p?.open?.list.find(q => q.id === o.ref); if (q) { p.thumb ||= snap(p.open.list.map(q => [q.id, p.open.make(q.id), false])); return `<h2>${esc(_('我捡到了{0}，送给你', nameIn(q)))}</h2><img class="thing" alt="" src="${p.thumb[q.id]}"><p><small>${_('收藏了 {0} 件，一共 {1} 件', o.have.length, THINGS.length)}</small></p>${btn('place', _('摆进房间'), `data-k="finds/${q.id}"`, 'big')}`; } }
  if (o.kind === 'poem') { const { b, i, e } = poemOf(n); return `<h2>${_('我在路上想起一首诗')}</h2><div class="tale"><strong>${esc(e[0])}</strong><small>${esc(e[1])}</small>${e[2].slice(0, 4).map(l => `<p>${esc(l)}</p>`).join('')}</div>${btn('see', _('看整首'), `data-k="${b}" data-n="${i}"`)}`; }
  const story = o.kind === 'story', mine = story ? own.out : own.jokes, list = mine?.length ? mine : TALES[story ? kindOf() === 'dog' ? 'dog' : 'cat' : 'joke']; return `<h2>${_(story ? '路上听来的小故事' : '路上听来的笑话')}</h2>${P(tale(list, n)[LANG])}`;
}
const heartTex = paper(64, 64, g => { g.fillStyle = '#ff5d73'; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-8, 30, 8, 2, 32, 20); g.bezierCurveTo(56, 2, 72, 30, 32, 56); g.fill(); }); let bits = [];
function hearts(k) { if (calm) return; for (let i = 0; i < k; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: heartTex, transparent: true, depthTest: false, toneMapped: false })), p = cat.g.position; s.position.set(p.x + (Math.random() - .5) * .8, p.y + 1.7, p.z + (Math.random() - .5) * .8); s.userData.v = new T3.Vector3((Math.random() - .5) * .5, .9 + Math.random() * .6, 0); s.userData.g = 0; bits.push({ h: s, t: -i * .1, k: .32 }); scene.add(s); } }
function sparks(p) { if (!calm) for (let i = 0; i < 16; i++) { const h = halo(i % 2 ? '#fff3c0' : '#ffb36b', .32, p.x, p.y, p.z); h.userData.v = new T3.Vector3(Math.random() * 1.8, Math.random() * 2.4, (Math.random() - .5) * 2.6); h.userData.g = 3; bits.push({ h, t: 0, k: .32 }); scene.add(h); } }
/* 每只动物有自己的专属动作：猫踩奶，狗追着尾巴转圈，外加的写在包里 */
const doTrick = () => { const t = me().trick; queue({ ...wait(t.secs + .1, () => { cat.trick = 0; stir(t.secs * 1000 + 500); if (t.say) say(tx(t.say), 3200); t.calm ? snd.purr(t.secs) : snd.trick(); }), then: () => { hearts(3); } }); };
const dropTex = paper(32, 32, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill(); });
function puff(q) { if (calm) return; const o = cat.rig?.at[q.at]; if (!o) return; o.updateWorldMatrix(true, false); const p = o.getWorldPosition(new T3.Vector3()), a = cat.g.rotation.y, v = q.v || [0, 2, 1]; for (let i = 0; i < Math.min(40, q.n || 16); i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: dropTex, color: /^#[0-9a-f]{6}$/i.test(q.color) ? q.color : '#9fd4ef', transparent: true, toneMapped: false })), j = () => (Math.random() - .5) * (q.wide ?? .8), x = v[0] + j(), z = v[2] + j(); s.position.copy(p); s.userData = { v: new T3.Vector3(Math.cos(a) * x + Math.sin(a) * z, v[1] + j(), -Math.sin(a) * x + Math.cos(a) * z), g: q.g ?? 5 }; bits.push({ h: s, t: -i * .03, k: q.size || .1 }); scene.add(s); } }
/* 点哪里，它就走到哪里，坐下来看着你。第一次走过来时说一句怎么交代事情，只说一次 */
function come(x, z) { if (flying) return; if (isOut()) return names(); queue(...walk(x, z, 2), { ...wait(.9, () => { cat.look = null; cat.g.rotation.y += Math.atan2(Math.sin(FACE() - cat.g.rotation.y), Math.cos(FACE() - cat.g.rotation.y)) * .5; cat.look = FACE(); }), then: () => { cat.joy = .9; rest = 9; if (!keep1('shijian-hint')) { keep1('shijian-hint', '1'); say(_('长按我，可以交代事情。长按家具和小摆设，就能搬动。'), 8000); } } }); }
const FACE = () => Math.PI / 4 + turn;
/* 把球丢出去。小猫扑过去再拍一下，小狗叼回来放在你面前，外加的动物照包里写的做 */
function play(to) {
  if (away('toys')) { L().off = L().off.filter(x => x !== 'toys'); setFurn(); layThings(); keepLayout(); } const how = me().react?.ball || 'pounce', from = yarn.position.clone(), q = to || stroll() || [1.2, 2.6], end = new T3.Vector3(q[0], .21, q[1]); cat.hold = 0;
  const path = walk(q[0], q[1], 2.9), last = path.pop(), prev = path.at(-1)?.go || [cat.g.position.x, cat.g.position.z], d = last ? Math.hypot(last.go[0] - prev[0], last.go[1] - prev[1]) : 0; if (last && d > .6) path.push(goTo(last.go[0] - (last.go[0] - prev[0]) / d * .55, last.go[1] - (last.go[1] - prev[1]) / d * .55, 2.9));
  const facing = () => { cat.look = Math.atan2(yarn.position.x - cat.g.position.x, yarn.position.z - cat.g.position.z); }, cheer = () => { hearts(4); say(tx(me().got), 2600); }; snd.meow();
  const start = wait(to ? .05 : .35, () => { rolling = { a: from, b: end, t: 0 }; });
  if (how === 'fetch') { const home = freeAt(1.9, 3.3) ? [1.9, 3.3] : [1.3, 2.6]; return queue(start, ...path, { ...wait(.45, facing), then: () => { rolling = null; cat.hold = 1; cat.joy = 5; acts.unshift(...walk(...home, 2.4), { ...wait(.5, () => { cat.look = FACE(); }), then: () => { cat.hold = 0; const p = cat.g.position, a = cat.g.rotation.y; rolling = { a: yarn.position.clone(), b: new T3.Vector3(p.x + Math.sin(a) * .95, .21, p.z + Math.cos(a) * .95), t: .5 }; cat.joy = 1.5; cheer(); } }); } }); }
  if (how === 'trick') return queue(start, ...path, { ...wait(me().trick.secs + .1, () => { facing(); cat.trick = 0; snd.trick(); }), then: cheer });
  queue(start, ...path, { ...wait(.5, () => { facing(); cat.joy = 2.2; }), then: () => { const p = cat.g.position, a = cat.look ?? 0, n = [clampX(yarn.position.x + Math.sin(a) * .8), clampZ(yarn.position.z + Math.cos(a) * .8)]; if (freeAt(...n)) rolling = { a: yarn.position.clone(), b: new T3.Vector3(n[0], .21, n[1]), t: .4 }; } }, { ...wait(1), then: cheer });
}
async function pet(kind, to) {
  if (isOut()) return callHome(); if (trans) { trans = ''; }
  if (flying) return; const T = day(), t = S.pet.day === T ? S.pet : {}; if (kind === 'feed' && t.feed) return say(_('今天已经吃饱了。'));
  if (kind === 'stroke') { queue(wait(2.2, () => { cat.joy = 2.2; cat.look = FACE(); })); hearts(2); snd.purr(3); if (me().react?.stroke === 'trick' || Math.random() < .3) doTrick(); kind = 'pat'; }
  else if (kind === 'pat') { queue(wait(1.4, () => { cat.joy = 1.4; })); hearts(3); if (Math.random() < .75) snd.meow(); snd.purr(3.6); if (Math.random() < .35) doTrick(); else { const w = me().pat.length ? me().pat : PETS.cat.pat; say(tx(w[Math.floor(Math.random() * w.length)]), 2600); } }
  if (kind === 'feed') { bowlFood.visible = true; queue(...walk(2.35, 1.35, 2.2), { ...wait(2.4, () => { cat.look = .72; if (me().react?.bowl === 'trick') { cat.trick = 0; snd.trick(); } else cat.eat = 2.4; }), then: () => { bowlFood.visible = false; cat.joy = 1.4; hearts(5); snd.purr(5); say(_('好吃。'), 2600); } }); }
  if (kind === 'play') play(to);
  const r = await tell(api.touchPet({ kind, day: T })); if (r) proud(r); }
let rolling = null; const roll = dt => { if (!rolling) return; const r = rolling; r.t += dt; const k = 1 - (1 - Math.min(1, r.t / 1.3)) ** 3; yarn.position.lerpVectors(r.a, r.b, k); yarn.position.y = .21 + Math.abs(Math.sin(k * 9)) * .25 * (1 - k); yarn.rotation.set(k * 9, 0, -k * 7); if (k >= 1) rolling = null; };
async function claim(at) { const g = GIFTS.find(x => x.at === at), r = await tell(api.claimGift({ at })); if (!r) return; S.pet = r.pet; snd.drop(); hearts(8); cat.joy = 1.6; if (g.style) { shut(); pops = []; await furnishRoom(g.style); S.room.style = styleId; hearts(12); say(_('这是我们俩养出来的窝。以后在“换风格”里随时可以回来。'), 9000); if (styleId === g.style) tell(api.setRoom({ style: g.style })); } else if (g.piece) { shut(); const o = placePiece(giftPiece(g)); layThings(); if (o) sparks(new T3.Vector3(o.x, .5, o.z)); say(_('{0}送给你，已经放在地上了。按住它就能挪地方。', giftName(g)), 8000); } else { layThings(); again(); say(_('{0}我戴上了，好看吗？', giftName(g)), 6000); } }
function proud(r) { const was = S.pet.love; S.pet = r.pet; if (r.pet.love > was && ready(r.pet).some(g => g.at > was)) setTimeout(() => { layThings(); again(); say(_('我叼了一件东西来，在盒子里，你打开看看。'), 7000); }, 3600); if (r.checked) setTimeout(() => { say(_('今天打卡了，连续 {0} 天。', r.pet.streak), 3000); hearts(6); }, 1600); if (r.up) { setGifts(); hearts(8); } again(); }

/* 丢进来：接住，跑过去，摆好 */
const jobs = [], curve = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, arc = (a, b, t, hop) => a.clone().lerp(b, t).add(new T3.Vector3(0, Math.sin(Math.PI * t) * hop, 0));
function carry(it, from, words, then) { if (isOut()) { appear(); cat.g.position.set(-3, .02, DOORZ); trans = ''; stepOut('call'); S.out = { ...S.out, home: 1 }; tags(); } jobs.push({ it, from, words, then }); if (!flying) nextJob(); }
function nextJob() {
  flying = jobs.shift() || null; if (!flying) return; const j = flying; layThings(); const s = spots().get(j.it.id); if (!s) { flying = null; layThings(); again(); if (j.words) say(j.words, 6500); return nextJob(); }
  j.s = s; j.o = make(j.it, s); j.t = 0; j.step = 0; j.end = new T3.Vector3(...s.p); if (!j.from) j.from = new T3.Vector3(0, -.8, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(cam.position.length() * .72).add(cam.position); j.o.position.copy(j.from); scene.add(j.o); collect(); mood(); acts = []; act = null; cat.zT = 0; cat.wT = 0; if (calm) land();
}
const above = () => cat.g.position.clone().add(new T3.Vector3(0, 2.1, 0));
function fly(dt) {
  const j = flying; if (!j) return; j.t += dt; const o = j.o, p = cat.g.position; o.rotation.set(...j.s.r);
  if (j.step === 0) { const k = curve(Math.min(1, j.t / .85)); o.position.copy(arc(j.from, above(), k, 1)); o.rotation.y += (1 - k) * 5; o.scale.setScalar(2 - k * .7); cat.look = .75; if (k >= 1) { j.step = 1; j.t = 0; } }
  else if (j.step === 1) { const [x, z] = NEAR(j), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), s = 2.7 * dt; cat.wT = 1; if (d <= s) { p.x = x; p.z = z; j.step = 2; j.t = 0; j.a = above(); } else { p.x += dx / d * s; p.z += dz / d * s; cat.look = Math.atan2(dx, dz); } o.position.copy(above()).y += Math.abs(Math.sin(performance.now() / 90)) * .06; }
  else { const k = curve(Math.min(1, j.t / .7)); cat.wT = 0; cat.look = Math.atan2(j.end.x - p.x, j.end.z - p.z); o.position.copy(arc(j.a, j.end, k, .8)); o.scale.setScalar(1.3 - k * .3); if (lid && j.it.to === 'box') lid.rotation.x = -1.15 - Math.sin(Math.PI * k) * .9; if (k >= 1) land(); }
}
function land() { const j = flying; j.o.removeFromParent(); flying = null; layThings(); sparks(j.end); snd.drop(); const c = things.children.find(x => x.userData.id === j.it.id); if (c) pops.push({ o: c, t: 0, d: .35 }); if (j.words) say(j.words, 6500); j.then?.(j.end); rest = 2.5; again(); if (jobs.length) nextJob(); }
const wordsFor = (it, off = []) => { const N = nameOfPart(it.to); if (away(HOME[it.to])) return _('我先收着。{0}在储物间里，点菜单里的“{0}”就能看到。', N); if (it.to === 'wall') return it.up === 0 ? _('收进存储柜的图片里了。') : off.length ? _('挂到{0}上了。最早的那张收进了存储柜的图片里。', N) : _('挂到{0}上了。', N); if (it.to === 'box') return it.due ? _('放进{0}了，{1}。', N, dueText(it.due, day(), LANG)) : _('放进{0}了。还没有日子。', N); return _(it.url ? '贴到{0}上了，我去看看里面写什么。' : '贴到{0}上了。', N); };
async function drop(x, o = {}) { shut(); menu(false); const r = await tell(api.dropItem({ ...x, day: day() })); if (!r) return false; offWall(r.off); S.items.push(r.item); if (x.photo) await setPic(r.item.id, x.photo); o.first?.(); carry(r.item, null, o.words || wordsFor(r.item, r.off), o.then); wake(); if (!x.photo) autoSkills('new', r.item.id); return true; }

/* 管家在后台改了什么，页面跟着变 */
let fast = 0, busyPoll = false; const wake = () => { fast = performance.now() + 9e4; };
async function sync() {
  if (!K || busyPoll || flying || arranging() || document.hidden) return; busyPoll = true;
  try { const { rev } = await api.getRev({}); if (rev !== S.rev) { const N = await api.getRoom({}); if (arranging()) { busyPoll = false; return; } // 取的时候用户动了布置，这份就旧了，下次再取
    const outNow = isOut(), old = new Map(S.items.map(i => [i.id, i])), was = spots(), logs = S.log.length ? S.log[0].id : 0; const moved = N.items.filter(i => old.has(i.id) && old.get(i.id).to !== i.to), fresh = N.items.filter(i => i.up !== 0 && (!old.has(i.id) || i.up === 1 && old.get(i.id).up === 0)); S = N; await readCal(); if (outNow !== isOut() && !trans) { if (isOut()) vanish(); else enter(false); } setFurn(); findBlocks(); walls(); windowView(); if (moved.length || fresh.length) { for (const i of moved) carry(i, was.has(i.id) ? new T3.Vector3(...was.get(i.id).p) : null, _('我又看了一眼，{0}', wordsFor(i))); for (const i of fresh.slice(0, 6)) carry(i, null, wordsFor(i)); } else layThings(); const l = S.log[0]; if (l && l.id !== logs) { say(l.text, 7000); }
    // 跟 Muse 说码换来的、请 Muse 换上的，房间开着也马上看得到
    if (!taking && api.demo !== true) { const got = await newKits(); if (got.length) { await takeIn(got[0].id); await openZoo(); } if (Date.now() - styled > 8000 && !arr && !flying) { if (S.room.style !== styleId && S.room.style !== stuck1 && kits.some(x => x.id === S.room.style)) { pops = []; await furnishRoom(S.room.style); } if (cat.kind !== kindOf()) await changePet(kindOf()); } if (got.length && !open && !arr && $('hello').hidden) await showPrize(got[0].id, got[0].name, false); } const news = unseen().find(s => !told1.has(stateOf(s.id).run)); ui(); again(); if (news) announce(news); } } catch (e) { console.error(e); } busyPoll = false;
}
setInterval(mail, 60000); setInterval(() => { if (abilities.length && !open && !arr && !flying && $('hello').hidden) autoSkills('daily'); }, 20000);
setInterval(() => { if (performance.now() < fast || Math.random() < .25) sync(); }, 2500);

/* ---------- 镜头 ---------- */
// 清晰度按设备自动调：先用最清晰的，画得慢就降一档，直到顺畅
const QUALITY = [1, .72, .52, .38]; let ql = 0, slow = 0, seen = 0;
function pace(ms) { if (lite || ms > 3000) return; seen++; slow += ms; if (seen < 40 && (seen < 5 || slow < 2500)) return; const a = slow / seen; seen = slow = 0; if (a > 250 || (a > 90 && ql > 2)) { lite = true; R.shadowMap.enabled = sun.castShadow = false; return frame(); } if (a > 30 && ql < 3) { ql++; if (ql > 1 && sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } frame(); } }
let turn = 0, W = 0, H = 0, tall = false, B = [0, 1, 0, 1], still = 1; const corners = [-4.2, 5.5].flatMap(x => [-.3, 4.5].flatMap(y => [-3.7, 5.5].map(z => new T3.Vector3(x, y, z)))).filter(p => !(p.x > 0 && p.y > 1 && p.z > 0));
/* 先算出刚好装下整间房的画面（B 是房间在这张画面里的边界），再从里面取一块：z 是放大几倍，u、v 是取哪一块的中心 */
const HOMEV = () => tall ? { u: .4, v: .47 } : { u: .5, v: .5 }, V = { z: 0, u: .5, v: .5 }; let move = null, back0 = null; const MAXZ = 7;
function lens(w, h, side, room, pitch) {
  cam.aspect = w / h; const P = pitch || (tall ? .7 : W < 560 ? .66 : .5), a = Math.PI / 4 + turn; let D = 30; cam.clearViewOffset();
  for (let i = 0; i < 5; i++) { cam.position.set(.7 + Math.sin(a) * Math.cos(P) * D, 1.6 + Math.sin(P) * D, 1 + Math.cos(a) * Math.cos(P) * D); cam.lookAt(.7, 1.6, 1); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); B = [1e9, -1e9, 1e9, -1e9]; for (const p of corners) { const q = p.clone().project(cam), x = (q.x + 1) / 2 * w, y = (1 - q.y) / 2 * h; B = [Math.min(B[0], x), Math.max(B[1], x), Math.min(B[2], y), Math.max(B[3], y)]; } D *= Math.max((B[1] - B[0]) / (w - side * 2), (B[3] - B[2]) / room); }
}
/* 看文件时、切到别的画面时，立体画面停下来，缩小画布，省电，也少占内存 */
const asideFor = { file: false, away: false }; let halted = false, lost = 0;
function aside(why, on) {
  if (asideFor[why] === on) return; asideFor[why] = on; frame(); if (asideFor.file || asideFor.away) return;
  R.render(scene, cam); seen = slow = 0; last = performance.now(); stir(1500); if (halted) { halted = false; requestAnimationFrame(loop); }
}
function frame() {
  W = innerWidth; H = innerHeight; if (!W || !H) return; const was = tall; tall = narrow(); document.body.classList.toggle('tall', tall); R.setPixelRatio(asideFor.away ? 4 / W : asideFor.file ? Math.min(1, Math.sqrt(4.5e5 / (W * H))) : lite ? Math.min(1, Math.sqrt(4.5e5 / (W * H))) : Math.min(3, Math.max(devicePixelRatio, 2), Math.sqrt(9e6 / (W * H))) * QUALITY[ql]); R.setSize(W, H, false); lens(W, H, tall ? 0 : 24, Math.max(120, H - (arr ? $('tray').offsetHeight + 30 : 48)));
  still = tall ? Math.min(1.22, Math.max(1, (H - (arr ? $('tray').offsetHeight : 0)) * .62 / (B[3] - B[2]))) : 1; if (!V.z || was !== tall) Object.assign(V, { z: still, ...HOMEV() }); view(); if (asideFor.file && !asideFor.away) R.render(scene, cam);
}
const low = () => arr ? ($('tray').offsetHeight + 12) / 2 : 0;
function view() {
  stay = false; V.z = Math.min(MAXZ, Math.max(1, V.z)); const bw = B[1] - B[0], bh = B[3] - B[2], w = W / V.z, h = H / V.z, lim = (c, half, len, more) => { const m = Math.min(.5, Math.max(0, half - more) / len); return Math.min(1 - m, Math.max(m, c)); };
  V.u = lim(V.u, w / 2, bw, tall ? w * .06 : w * .3); V.v = lim(V.v, h / 2, bh, tall ? h * .3 : h * .3); if (V.z < 1.02) V.u = V.v = .5; stir(250); cam.setViewOffset(W, H, B[0] + V.u * bw - w / 2, B[2] + V.v * bh - h / 2 + low() / V.z, w, h); place();
}
const pan = (dx, dy) => { V.u -= dx / V.z / (B[1] - B[0]); V.v -= dy / V.z / (B[3] - B[2]); view(); };
function zoom(z, x, y) { z = Math.min(MAXZ, Math.max(1, z)); const k = 1 / V.z - 1 / z; V.u += (x - W / 2) * k / (B[1] - B[0]); V.v += (y - H / 2) * k / (B[3] - B[2]); V.z = z; view(); }
function glide(to) { move = null; if (calm) { Object.assign(V, to); view(); } else move = { a: { ...V }, b: to, t: 0 }; }
/* 把镜头推到某个地方：p 是房间里的一点，y 是它落在屏幕的多高处 */
function lookTo(p, z, y = .5) { cam.clearViewOffset(); cam.updateMatrixWorld(); const q = p.clone().project(cam), o = { z, u: ((q.x + 1) / 2 * W - B[0]) / (B[1] - B[0]), v: ((1 - q.y) / 2 * H + (.5 - y) * H / z - B[2]) / (B[3] - B[2]) }; view(); glide(o); }
const near = () => tall ? 1.8 : still, LOOK = { shelf: () => xf('shelf', [2.35, 1.9, -2.9]), wall: () => [-3.9, 2.9, -1.3], board: () => [-3.9, 2.9, 1.9], box: () => xf('desk', [-3.3, 1.2, 1]), files: () => xf('cabinet', [4.7, .9, -2.9]), sofa: () => xf('sofa', [-1.55, 1.2, -2.6]), cat: () => [cat.g.position.x, .9, cat.g.position.z] };
function lookAt(k) { const p = LOOK[k]; if (!p || away(HOME[k])) return; if (k !== 'sofa' && !back0) back0 = { ...V }; lookTo(new T3.Vector3(...p()), Math.max(V.z, near() * (k === 'sofa' ? 1.7 : 1.25)), k === 'sofa' ? .5 : .24); }
/* 平时只看见房间；点一下空处，名牌出来几秒；菜单不用时自己收起 */
let nameT = 0, menuT = 0, sight = null; const names = (ms = 4000) => { nameT = performance.now() + ms; document.body.classList.add('names'); }, busyMenu = () => { menuT = performance.now() + 9000; };
function menu(on) { const M = $('menu'); if (on === !M.hidden) return; if (on && sel) pickUp(null); M.hidden = !on; $('open').setAttribute('aria-expanded', on); document.body.classList.toggle('menu-up', on); $('styles').hidden = true; $('skin').setAttribute('aria-expanded', false); if (on) { if (!open) sight = { ...V }; shut(); names(9000); busyMenu(); } else if (M.contains(document.activeElement)) document.activeElement.blur(); }
function idle(now) { if (toolT && now > toolT && !held) pickUp(null); if (nameT && now > nameT) { nameT = 0; document.body.classList.remove('names'); } if (!$('menu').hidden && now > menuT) { if (document.activeElement === $('text') || $('text').value) busyMenu(); else menu(false); } }
const scr = (x, y, z) => { const q = new T3.Vector3(x, y, z).project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; };
function pin(e, x, y, up) { if (!e || e.hidden) return; const w = e.offsetWidth, h = e.offsetHeight; e.style.transform = `translate(${Math.round(Math.min(W - w - 6, Math.max(6, x - w / 2)))}px,${Math.round(Math.min(H - h - 6, Math.max(tall ? 58 : 6, y - (up ? h + 12 : h / 2))))}px)`; }
function place() { for (const k in SPOT) pin($('tag-' + k), ...scr(...SPOT[k]())); const p = cat.g.position, [x, y] = scr(p.x, 0, p.z); pin($('tag-cat'), x, y + 26); pin($('say'), ...scr(p.x, p.y + (flying ? 2.9 : cat.zT ? 1.2 : 2.05), p.z), 1); }

/* 给房间拍照：照现在的角度另画一张大的，下面留一条写名字。只在这台设备上画，不送到别处 */
let shotNo = 0; const shine = on => { R.shadowMap.enabled = sun.castShadow = on; scene.traverse(o => { for (const m of [o.material].flat()) if (m) m.needsUpdate = true; }); };
async function takeShot() {
  const no = ++shotNo, ids = new Set(picked); shot = ''; file = null; if (open === 'shot') panel('shot', true); await breathe(); await breathe();
  for (const id of ids) { const e = await picOf(id); for (let i = 0; i < 40 && e.src && !e.t.image; i++) await new Promise(r => setTimeout(r, 50)); } if (no !== shotNo || open !== 'shot') return;
  const [w, h] = shape === 'tall' ? [1104, 1244] : [1104, 1002], k = lite ? 1.4 : 1.6, base = S.items.find(i => i.id === L().view) && !ids.has(L().view), glass = sky.map(o => o.material.map), tone = sky.map(o => o.material.color.getHex()), hid = [mark, ...bits.map(b => b.h)].filter(o => o?.visible), quick = lite, old = { ...V }, look = sight || old; let pic;
  try {
    shooting = ids; pops.forEach(p => p.o.scale.setScalar(1)); pops = []; layThings(); hid.forEach(o => { o.visible = false; }); if (base) sky.forEach((o, i) => { o.material.map = K.view[i]; o.material.color.set('#ffffff'); }); if (quick) shine(true);
    R.setPixelRatio(k); R.setSize(w, h, false); /* 竖版站高一点看，方形平一点，整间房刚好放满。自己放大了看的，照放大的拍 */lens(w, h, 34, h - 68, shape === 'tall' ? .84 : .64); const near = look.z / still > 1.4, z = near ? look.z / still : 1, bw = B[1] - B[0], bh = B[3] - B[2]; cam.setViewOffset(w, h, B[0] + (near ? look.u : .5) * bw - w / z / 2, B[2] + (near ? look.v : .5) * bh - h / z / 2, w / z, h / z); R.render(scene, cam);
    const c = document.createElement('canvas'), g = c.getContext('2d'), css = K.css[night ? 'night' : 'day'], F = getComputedStyle(document.documentElement), head = F.getPropertyValue('--user') || 'sans-serif', cut = (t, px) => { while (t.length > 2 && g.measureText(t).width > px) t = t.slice(0, -2) + '…'; return t; }; c.width = 1200; c.height = h + 48 + 208; g.fillStyle = css[2]; g.fillRect(0, 0, c.width, c.height); g.fillStyle = F.getPropertyValue('--wall').trim() || css[0]; g.fillRect(48, 48, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 48, 48, w, h);
    g.fillStyle = css[1]; g.textBaseline = 'alphabetic'; g.font = `600 27px ${head}`; g.textAlign = 'right'; const mine = PRODUCT.by, side = g.measureText(mine).width; g.globalAlpha = .75; g.fillText(brand(), 1148, h + 48 + 98); g.fillText(mine, 1148, h + 48 + 142); g.globalAlpha = 1; g.textAlign = 'left'; g.font = `700 60px ${head}`; g.fillText(cut(S.room.roomName || _('小房间'), 1050 - side), 52, h + 48 + 100); g.font = `400 30px ${head}`; g.globalAlpha = .85; g.fillText(cut(_('和{0}住在这里', petName()), 1050 - side), 54, h + 48 + 150); pic = c;
  } catch (e) { console.error(e); } finally { shooting = null; if (quick) shine(false); hid.forEach(o => { o.visible = true; }); sky.forEach((o, i) => { o.material.map = glass[i]; o.material.color.set(tone[i]); }); Object.assign(V, old); layThings(); frame(); }
  if (no !== shotNo || open !== 'shot') return; if (!pic) return say(_('没拍成，再试一次。')); shot = pic.toDataURL('image/jpeg', .92); try { file = new File([await new Promise(r => pic.toBlob(r, 'image/jpeg', .92))], 'room.jpg', { type: 'image/jpeg' }); } catch {} if (no === shotNo && open === 'shot') panel('shot', true); snd.drop?.();
}
/* ---------- 每一帧 ---------- */
let last = 0; const back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
function step(now, dt) {
  const T = now / 1000; if (n !== +night) { n = Math.min(1, Math.max(0, n + (night ? 1 : -1) * dt * 1.2)); mood(); }
  pops = pops.filter(p => { p.t += dt; const k = Math.min(1, Math.max(0, p.t / p.d)), s = Math.max(.001, back(k)); if (p.y) p.o.scale.set(1, s, 1); else p.o.scale.setScalar(s); return k < 1; });
  bits = bits.filter(s => { s.t += dt; const u = s.h.userData; if (s.t > 0) { s.h.position.addScaledVector(u.v, dt); u.v.y -= dt * (u.g || 0); } s.h.scale.setScalar(s.k); s.h.material.opacity = s.t < 0 ? 0 : Math.max(0, 1 - s.t / 1.1); if (s.t > 1.1) { s.h.removeFromParent(); s.h.material.dispose(); } return s.t <= 1.1; });
  newsStep(); holdStep(); roll(dt); if (cat.hold) { const a = cat.g.rotation.y, p = cat.g.position; yarn.position.set(p.x + Math.sin(a) * .72, .8, p.z + Math.cos(a) * .72); } if (flying) { fly(dt); p2(dt); } else live(dt, T); pose(calm ? 0 : T, dt); if (mark) { mark.update(); toolAt(); } if (now > sayT) $('say').hidden = true; idle(now); if (move) { move.t += dt; const k = curve(Math.min(1, move.t / .55)), { a, b } = move; Object.assign(V, { z: a.z * (b.z / a.z) ** k, u: L3(a.u, b.u, k), v: L3(a.v, b.v, k) }); if (k >= 1) move = null; view(); } else place(); swing(dt); R.render(scene, cam);
}
let hold = !!opts.hold, wasBusy = true; const busy = now => now < stirT || n !== +night || flying || move || pops.length || bits.length || rolling || act || acts.length || jobs.length || held?.m || fingers.size || cat.joy > 0 || cat.eat > 0 || cat.trick >= 0 || Math.abs(cat.w - cat.wT) > .02 || Math.abs(cat.z - cat.zT) > .02;
/* 省力模式里，两张画之间至少留出画一张的时间给别的事；没有动静就只看看时间，不画 */
const loop = now => {
  if (asideFor.file || asideFor.away) { halted = true; return; }
  const b = !lite || busy(now), dt = Math.min(lite ? .2 : .05, (now - last) / 1000); if (b || wasBusy) { pace(now - last); last = now; step(now, dt); } else { if (now > sayT) $('say').hidden = true; idle(now); last = now; } wasBusy = b;
  if (hold) return; if (!lite) requestAnimationFrame(loop); else if (b) setTimeout(() => requestAnimationFrame(loop), Math.min(400, performance.now() - now)); else asleep = setTimeout(() => { asleep = 0; loop(performance.now()); }, 500);
};
for (const t of ['pointerdown', 'pointerup', 'click', 'keydown', 'wheel', 'input']) addEventListener(t, () => stir(700), { capture: true, passive: true });

/* ---------- 操作 ---------- */
const ray = new T3.Raycaster(), hit = e => { ray.setFromCamera(new T3.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), cam); for (const h of ray.intersectObjects(hits, true)) { if (h.object.isSprite || h.object.material?.type === 'MeshBasicMaterial') continue; let o = h.object; while (o) { if (o.userData.hit !== undefined) return o.userData.hit; o = o.parent; } return ''; } return ''; };
let gone = 0, down = null, tap = null, tapT = 0, pressT = 0; const spotAt = e => { const v = new T3.Vector3(); return aim(e.clientX, e.clientY).ray.intersectPlane(new T3.Plane(new T3.Vector3(0, 1, 0), -.21), v) ? [Math.min(4.9, Math.max(-3.2, v.x)), Math.min(4.9, Math.max(-2.7, v.z))] : null; };
cv.addEventListener('contextmenu', e => e.preventDefault()); const fingers = new Map(), pair = () => { const [a, b] = [...fingers.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), r: Math.atan2(b.y - a.y, b.x - a.x) }; }; let two = null;
const spin = t => { turn = Math.max(-.42, Math.min(.42, t)); frame(); }, resting = () => document.body.classList.contains('rest'), leaveRest = () => { document.body.classList.remove('rest'); glide({ z: still, ...HOMEV() }); };
cv.onpointerdown = e => { move = null; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch {} if (fingers.size === 2) { if (held) { if (held.m) letGo(); held = null; } down = null; two = { ...pair(), t: turn, far: 0 }; return; } if (fingers.size > 2 || (arr && grab(e))) return; if (sel && !arr) { const o = sel.o; if (grab(e) && sel.o === o) return; held = null; pickUp(null); gone = 1; } else gone = 0; down = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, t: turn, m: 0, c: arr ? '' : hit(e), p: 0, d: 0, far: 0, v: [0, 0] }; if (down.c === 'cat' && !resting()) { const d = down; clearTimeout(pressT); pressT = setTimeout(() => { if (down === d && !d.m) { d.long = 1; tap = null; navigator.vibrate?.(12); panel('cat'); } }, 480); } else if (!arr && !flying && !resting() && down.c !== 'yarn' && down.c !== 'bowl' && down.c !== 'gift') { const d = down, q = { clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId }; clearTimeout(pressT); pressT = setTimeout(() => { if (down === d && !d.m && !flying && fingers.size === 1 && lift1(q)) { down = null; shut(); menu(false); } }, 480); } };
cv.onpointermove = e => {
  const f = fingers.get(e.pointerId); if (f) { f.x = e.clientX; f.y = e.clientY; }
  if (two) { if (fingers.size < 2) return; const q = pair(); let r = q.r - two.r; r = Math.atan2(Math.sin(r), Math.cos(r)); if (Math.abs(r) > .3) two.far = 1; if (two.far) spin(two.t + r * .8); pan(q.x - two.x, q.y - two.y); zoom(V.z * q.d / Math.max(20, two.d), q.x, q.y); two.x = q.x; two.y = q.y; two.d = q.d; return; }
  if (held) return drag(e); if (!down) return cv.classList.toggle('on', !!hit(e)); if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) down.m = 1; if (!down.m) return; if (down.c === 'cat') { if (down.long) return; const s = Math.hypot(e.clientX - down.px, e.clientY - down.py); down.far += s; down.px = e.clientX; down.py = e.clientY; if (!down.p && down.far > 24) { down.p = 1; pet('stroke'); } else if (down.far > 320) { down.far = 30; pet('stroke'); } return; }
  if (down.c === 'yarn' && !flying) { const q = spotAt(e), t = performance.now(); if (!q) return; if (!down.p) { down.p = 1; queue(); rolling = null; } else { const k = Math.max(8, t - down.t0); down.v = down.v.map((v, i) => v * .5 + (q[i] - down.q[i]) / k * 500); } down.q = q; down.t0 = t; yarn.position.set(q[0], .45, q[1]); return; }
  if (tall || V.z > 1.05) pan(e.clientX - down.px, e.clientY - down.py); else spin(down.t - (e.clientX - down.x) / W * 1.6); down.px = e.clientX; down.py = e.clientY;
};
const toss = d => { const still1 = performance.now() - d.t0 > 90, [x, z] = d.q, q = still1 ? [x, z] : [x + d.v[0] * .45, z + d.v[1] * .45], to = [Math.min(4.7, Math.max(-3, q[0])), Math.min(4.7, Math.max(-2.5, q[1]))]; let k = 1; while (k > 0 && !freeAt(x + (to[0] - x) * k, z + (to[1] - z) * k)) k -= .1; pet('play', [x + (to[0] - x) * Math.max(0, k), z + (to[1] - z) * Math.max(0, k)]); };
const lift = e => { clearTimeout(pressT); fingers.delete(e.pointerId); if (two) { if (!fingers.size) two = null; return true; } return false; };
cv.onpointercancel = e => { lift(e); if (held) { if (held.m) letGo(); held = null; } if (down?.p && down.c === 'yarn') toss(down); down = null; };
// 长按宠物后面板已经在手指底下打开，松手时浏览器还会补一次点击，正好落在“关上”上就会马上关掉，所以这一下不算
let longUp = -1e9; addEventListener('click', e => { if (performance.now() - longUp < 350) { longUp = -1e9; e.preventDefault(); e.stopPropagation(); } }, true);
cv.onpointerup = e => {
  if (lift(e)) return; if (held) return letGo(); const d = down; down = null; if (d?.long) longUp = performance.now(); if (!d || d.long) return; if (d.m) return d.c === 'yarn' && d.p ? toss(d) : undefined; if (arr) return pickUp(null); if (gone) { gone = 0; return; } if (resting()) return leaveRest(); const now = performance.now(), x = e.clientX, y = e.clientY;
  if (tap && now - tap.t < 330 && Math.hypot(x - tap.x, y - tap.y) < 34) { clearTimeout(tapT); tap = null; return closer(e); }
  const k = hit(e); tap = { t: now, x, y }; if (['cat', 'yarn', 'bowl'].includes(k)) { tap = null; return use(k); } clearTimeout(tapT); const some = open || !$('menu').hidden; tapT = setTimeout(() => { if (k && !some) use(k); else { const floor = !some && !k && onFloor(e); shut(); menu(false); if (floor) come(...floor); else if (!some) names(); } }, 260);
};
const onFloor = e => { const h = aim(e.clientX, e.clientY).intersectObjects(hits, true).find(x => !x.object.isSprite && x.object.material?.type !== 'MeshBasicMaterial'); return h && h.point.y < .3 ? [h.point.x, h.point.z] : null; };
function closer(e) { if (V.z > still * 1.35) return glide({ z: still, ...HOMEV() }); const p = aim(e.clientX, e.clientY).intersectObjects(hits, true)[0]?.point; if (p) lookTo(p, near() * 2.1); }
cv.addEventListener('wheel', e => { e.preventDefault(); move = null; zoom(V.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX, e.clientY); }, { passive: false });
$('open').onclick = () => menu(true); $('whole').onclick = () => { menu(false); turn = 0; frame(); glide({ z: 1, u: .5, v: .5 }); }; $('menu').addEventListener('pointerdown', busyMenu); $('menu').addEventListener('input', busyMenu); $('menu').addEventListener('focusin', busyMenu);
$('sub').onclick = $('places').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k) panel(k); };
$('snap').onclick = () => { panel('shot'); takeShot(); };
$('langs').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k || k === LANG) return; speak(k); S.room.lang = S.room.tongue = k; ui(); if (arr) shelfRow(); again(); tell(api.setRoom({ lang: k, tongue: k })); };
$('skin').onclick = () => { const o = $('styles').hidden; $('styles').hidden = !o; $('skin').setAttribute('aria-expanded', o); };
const hear = k => { heard[k] = !heard[k]; snd.set({ [k]: heard[k] }); snd.wake(); $(k).setAttribute('aria-checked', heard[k]); if (k === 'fx' && heard.fx) snd.meow(); if (snd.apple && heard.fx && !heard.music) say(_('只开叫声时，手机静音就听不见。开着音乐就不受影响。'), 6000); tell(api.setRoom({ [k]: heard[k] ? '1' : '0' })); }; $('music').onclick = () => hear('music'); $('fx').onclick = () => hear('fx');
for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => snd.wake(), true); // iPhone 只认 touchend 和 click
addEventListener('keydown', e => { if (e.key !== 'Escape' || !$('hello').hidden) return; if (!$('menu').hidden) { menu(false); $('open').focus(); } else if (open) { shut(); $('open').focus(); } });
$('tags').onclick = e => { const k = e.target.dataset.k; if (k === 'cat') panel('cat'); else if (k) use(k); }; $('light').onclick = flip; $('deco').onclick = () => arrange(!arr); $('tray').onclick = $('tool').onclick = arrClick;
$('styles').onclick = async e => { const b = e.target.closest('button'), k = b?.dataset.k; if (!k || flying || k === styleId) return; shut(); pops = []; await furnishRoom(k); S.room.style = k; $('st-' + k)?.focus({ preventScroll: true }); if (styleId === k) { say(_('换好了，你的东西一样没少。')); tell(api.setRoom({ style: k })); } };
$('drop').onsubmit = e => { e.preventDefault(); const t = $('text').value.trim(); if (!t) { say(_('先写点什么，或者贴一个网址。')); return $('text').focus(); } $('text').value = ''; $('text').blur(); drop({ text: t }); };
/* 拖进房间的东西：一张照片挂上墙，别的文件和一次好几个都进存储柜。柜子开着时，什么都进柜子 */
const isPic = f => f.type.startsWith('image/'), bringIn = l => { if (open === 'box' && l.length === 1 && isPic(l[0])) return snapIn(l[0]); if (open === 'files') return takeFiles(l); const p = l.filter(isPic), rest = l.filter(f => !isPic(f)); if (p.length) hangAll(p); if (rest.length) takeFiles(rest); };
/* 整张缩小，不裁。最长的一边 1400，存得下就行；原图请用户自己留着，或者放进存储柜 */
async function whole(f) { const b = await createImageBitmap(f), c = document.createElement('canvas'); let side = 1400, s = ''; for (; side > 500; side *= .8) { const k = Math.min(1, side / Math.max(b.width, b.height)); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); for (let q = .82; q > .5; q -= .12) { s = c.toDataURL('image/jpeg', q); if (s.length <= 29e4) { b.close(); return s; } } } throw Error('too big'); }
const offWall = off => { for (const i of S.items) if (off?.includes(i.id)) i.up = 0; };
/* 一张照旧接住、挂上。一次好几张：前 6 张上墙（用户自己摆过位置的不动，少挂几张），其余直接进存储柜的图片里 */
async function hangAll(l) {
  if (!l.length) return; if (l.length === 1) { try { drop({ photo: await whole(l[0]) }); } catch (e) { console.error(e); say(_('这张照片打不开，换一张试试。')); } return; }
  shut(); menu(false); const up = [], room = Math.max(1, WALL - at('wall').filter(i => L().photo[i.id]).length); let kept1 = 0, bad = 0; for (let i = 0; i < l.length; i++) { say(_('正在收照片，{0} / {1}', i + 1, l.length), 60000); try { const src = await whole(l[i]), r = await api.dropItem({ photo: src, day: day(), shelf: up.length >= room }); offWall(r.off); if (r.item.up) { S.items.push(r.item); await setPic(r.item.id, src); up.push(r.item); } else kept1++; } catch (e) { console.error(e); bad++; } }
  cab = null; const last = [up.length ? _('{0} 张挂上墙了。', up.length) : '', kept1 ? _('另外 {0} 张收进了存储柜的图片里。', kept1) : '', bad ? _('有 {0} 张打不开，没有放进来。', bad) : ''].filter(Boolean).join(LANG === 'en' ? ' ' : ''); if (!up.length) { layThings(); return say(last, 7000); } sayT = 0; up.forEach((it, i) => carry(it, null, i === up.length - 1 ? last : '')); wake();
}
let picOn = null, picFrom = ''; const openPic = it => { if (!it) return; picFrom = open; picOn = it; picOf(it.id).then(() => { if (open === 'pic') again(); }); panel('pic'); };
const picPage = () => { const i = picOn, up = i.up !== 0; return `<h2><button class="back" data-a="picback" aria-label="${_('返回')}">‹</button>${esc(i.title || i.text || _('照片'))}</h2>${pics.get(i.id)?.src ? `<img class="found" alt="${esc(i.title || i.text || _('照片'))}" src="${esc(pics.get(i.id).src)}">` : `<p class="sheet">${_('正在打开…')}</p>`}<p><small>${esc(_('{0}放进来的', new Date(i.at + 'T00:00:00').toLocaleDateString(TAG[LANG], { year: 'numeric', month: 'long', day: 'numeric' })))}</small></p>${up ? btn('shelve', _('收进存储柜'), `data-i="${i.id}"`) : btn('hang', _('挂上墙'), `data-i="${i.id}"`, 'big')}${btn('view', L().view === i.id ? _('窗外换回来') : _('放到窗外'), `data-i="${i.id}"`)}${btn('del', _('拿掉'), `data-i="${i.id}"`)}`; };
/* 从存储柜挂上墙，或者从墙上收进存储柜 */
async function hang(it, on) { const r = await tell(api.hangPhoto({ id: it.id, on })); if (!r) return; offWall(r.off); const own = S.items.find(x => x.id === it.id) || it; own.up = it.up = on ? 1 : 0; if (!S.items.includes(own)) { S.items.push(own); S.items.sort((a, b) => a.id - b.id); } cab = null; if (!on) { layThings(); if (open === 'pic') { picOn = own; panel('pic', true); } else again(); return say(_('收进存储柜的图片里了。'), 3500); } shut(); await picOf(own.id); carry(own, null, wordsFor(own, r.off)); }
// 选文件的框放在面板外面：从相机回来时面板可能重画过
$('infile').onchange = e => { const l = [...e.target.files]; e.target.value = ''; takeFiles(l); }; $('paperfile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; snapIn(f); };
$('photo').onclick = () => $('file').click(); $('file').onchange = e => { const l = [...e.target.files]; e.target.value = ''; hangAll(l.filter(isPic)); }; $('onefile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) onePic?.(f); };
addEventListener('paste', e => { const f = [...e.clipboardData.files][0]; if (f) { e.preventDefault(); bringIn([...e.clipboardData.files]); } }); addEventListener('dragover', e => { e.preventDefault(); document.body.classList.add('over'); }); addEventListener('dragleave', () => document.body.classList.remove('over'));
addEventListener('drop', e => { e.preventDefault(); document.body.classList.remove('over'); const f = [...e.dataTransfer.files], t = e.dataTransfer.getData('text').trim(); f.length ? bringIn(f) : t && drop({ text: t.slice(0, 2000) }); }); addEventListener('keydown', e => { if (e.key === 'Escape') { document.body.classList.remove('rest'); shut(); if (skipCard) skipCard(); else if (S.room.roomName) $('hello').hidden = true; } });
$('tray').addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'redeem') redeem(e.target); });
$('panel').addEventListener('input', e => { if (e.target.id === 'fq') { fq = e.target.value; fillFiles(); } });
$('panel').addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'keep') return keepPaper(); if (e.target.id === 'fname') renameFile($('fn').value.trim()); if (e.target.id === 'add') { const t = $('what').value.trim(); if (t) drop({ text: t, place: 'box', due: $('when').value ? $('when').value + ($('time').value ? ' ' + $('time').value : '') : '' }); else $('what').focus(); } if (e.target.id === 'stick') { const t = $('line').value.trim(); if (t) drop({ text: t, place: 'board' }); else $('line').focus(); } });
$('panel').addEventListener('change', e => {  if (e.target.id === 'remindat') { if (e.target.value) { S.room.remindAt = e.target.value; tell(api.setRoom({ remindAt: e.target.value })); again(); } return; } if (e.target.id === 'fsort') { moveFile(e.target.value); return; } const v = +e.target.dataset.v; if (v) { e.target.checked ? picked.add(v) : picked.delete(v); takeShot(); } const { s, f, on: sw } = e.target.dataset; if (sw) { keepSkill(sw, { on: e.target.checked ? 1 : 0 }).then(again); } if (s) { const v = e.target.type === 'checkbox' ? e.target.checked ? '1' : '0' : e.target.value; if (v || f !== 'time') keepSkill(s, { set: { [f]: v } }); } if (e.target.id === 'allskills') { S.room.skills = e.target.checked ? '1' : '0'; tell(api.setRoom({ skills: S.room.skills })); } if (e.target.id === 'roam') { S.room.roam = e.target.checked ? '1' : '0'; tell(api.setRoom({ roam: S.room.roam })); } if (e.target.id === 'auto') { S.room.auto = e.target.checked ? '1' : '0'; tell(api.setRoom({ auto: S.room.auto })); } });
$('panel').onclick = async e => {
  if (e.target.id === 'ver' && ++taps === 5) return panel('about', true);
  const b = e.target.closest('button'); if (!b) return; if (b.id === 'x') return shut(); if (b.dataset.a === 'keep-name' && open === 'news') { copied = 0; shut(); if (news.sample) setTimeout(() => { news = { at: 0, state: '', version: '', say: {} }; if (!open) thanks(true); }, 1200); return; } const { a, i, k } = b.dataset, it = S.items.find(x => x.id === +i) || cab?.shots?.find(x => x.id === +i); if (a === 'pic') return openPic(it); if (a === 'hang') return hang(it, true); if (a === 'shelve') return hang(it, false); if (a === 'hangfile') { const e = seenFile.get(k); shut(); return hangAll([e.blob]); } if (a === 'oldpics') { panel('files'); fsort = 'pic'; fmost = 200; return panel('files', true); } if (a === 'picback') { if (picFrom === 'files') { panel('files'); fsort = 'pic'; return panel('files', true); } return panel('wall'); }
  if (a === 'book') { list = false; book = k; page = null; panel('shelf'); } if (a === 'prev') flipTo(-1); if (a === 'next') flipTo(1); if (a === 'kept') { list = true; panel('shelf'); } if (a === 'see') { list = false; book = k; panel('shelf'); page = +b.dataset.n; panel('shelf', true); $('panel').scrollTop = 0; } if (a === 'backup') { saved = !saved; panel('cat', true); }
  if (a === 'fav') { const on = !favs().includes(k); S.favs = on ? [...favs(), k] : favs().filter(f => f !== k); panel('shelf', true); tell(api.setFav({ key: k, on })); } if (a === 'today') { page = null; panel('shelf'); } if (a === 'ding') { snd.trial(+k).catch(e => String(e.name || e)).then(async e => { heardAs = await snd.state() + (e ? ' · ' + k + ': ' + e : ''); const o = $('heard'); if (o) o.textContent = heardAs; }); return; } if (a === 'go') panel(k); if (a === 'pat' || a === 'feed' || a === 'play') pet(a); if (a === 'copy') { const q = b.parentNode.querySelector('q'); try { await navigator.clipboard.writeText(q.textContent); b.textContent = _('复制好了'); } catch { getSelection().selectAllChildren(q); b.textContent = _('已选中，请长按复制'); } } if (a === 'tocode') return codeEntry(); if (a === 'callhome') { shut(); callHome(); } if (a === 'sendout') sendOut(); if (a === 'tour') return tour(); if (a === 'place') { shut(); const o = placePiece(k); if (o) { sparks(new T3.Vector3(o.x, .5, o.z)); say(_('放好了。按住它就能挪地方。'), 5000); } } if (a === 'more') { more = !more; panel('cat', true); } if (a === 'claim') { b.disabled = true; claim(+k); } if (a === 'prize') { b.disabled = true; await prizeClick(k); b.disabled = false; } if (a === 'keep-name') shut(); if (a === 'names') hello(false, '', k === 'pet'); if (a === 'photo') $('file').click();

  if (a === 'do') { b.disabled = true; await runSkill(k, 'tap'); if (b.isConnected && !stateOf(k).busy) b.disabled = false; } if (a === 'skill') { act1 = k; peek = false; panel('skill'); sawSkill(k); } if (a === 'peek') { peek = true; panel('skill', true); } if (a === 'gone' || a === 'ungone') { await keepSkill(k, { gone: a === 'gone' ? 1 : 0 }); again(); }
  if (a === 'shoot') { panel('shot'); takeShot(); } if (a === 'shape') { shape = k; takeShot(); } if (a === 'share') navigator.share({ files: [file] }).catch(() => {});
  if (a === 'view') { L().view = L().view === +i ? 0 : +i; if (it && !S.items.includes(it)) S.items.push(it); windowView(); keepLayout(); panel(open === 'pic' ? 'pic' : 'wall', true); say(L().view ? _('窗外换成你的风景了。') : _('窗外换回来了。'), 2600); }
  if (a === 'read') { const r = await tell(api.readBook({ book, day: day() })); if (r) { S.books[book] = r.at; proud(r); cat.joy = 1.4; hearts(4); say(_('读完了。我也听到了。'), 3500); } }
  if (a === 'talk') { b.disabled = true; const cut = k.lastIndexOf('-'), en = bookIn(k.slice(0, cut)).e[+k.slice(cut + 1)]; if (await tell(api.explain({ key: k, title: en[0], who: en[1], text: en[2].join('\n').slice(0, 1800) }))) { S.talks[k] = { busy: 1, text: '' }; again(); wake(); } }
  if (a === 'done' || a === 'undone') { it.done = a === 'done' ? 1 : 0; tell(api.editItem({ id: it.id, done: it.done })); layThings(); again(); if (it.done) { say(_('好，这件办完了。'), 2500); cat.joy = 1.2; } }
  if (a === 'del') { undo = it; S.items = S.items.filter(x => x !== it); tell(api.removeItem({ id: it.id })); if (cab?.shots) cab.shots = cab.shots.filter(x => x.id !== it.id); if (open === 'pic') panel('wall'); layThings(); again(); } if (a === 'undo' && undo) { const u = undo; undo = null; S.items.push(u); S.items.sort((x, y) => x.id - y.id); tell(api.removeItem({ id: u.id, back: true })); layThings(); again(); }
  if (a === 'box') { const was = spots().get(it.id); it.to = 'box'; it.due = findDue(it.text, day()); tell(api.editItem({ id: it.id, to: 'box', due: it.due })); shut(); carry(it, was ? new T3.Vector3(...was.p) : null, wordsFor(it)); }
  if (a === 'help') { if (await tell(api.askButler({ id: it.id, day: day() }))) { it.busy = 'help'; again(); say(_('交给我。'), 2200); wake(); } }
  if (a === 'paper') return $('paperfile').click(); if (a === 'nopaper') { sheet = null; return panel('box'); } if (a?.startsWith('letter-')) return letterSet(a === 'letter-on'); if (a?.startsWith('news-')) return newsSet(a.slice(5)); if (a === 'leaf') { book = k; list = false; return panel('shelf'); } if (a?.startsWith('remind-')) return remind(a === 'remind-on');
  if (a === 'seepaper') { if (papers.has(it.id)) papers.delete(it.id); else { b.disabled = true; const r = await tell(api.getPhoto({ id: it.id })); if (r?.src) papers.set(it.id, r.src); } return again(); }
  if (a === 'reload') return location.reload();
  if (a?.startsWith('cal-')) return calClick(a.slice(4), b);
  if (a?.startsWith('f-')) return fileClick(a.slice(2), k, b);
  if (a === 'wipe') { faces = null; api.wipe(); if (opts.seed) api.seed(opts.seed); S = await api.getRoom({}); giftLv = -1; shut(); layThings(true); ui(); hello(true); }
};
addEventListener('resize', () => frame()); document.addEventListener('visibilitychange', () => { snd.sleep(document.hidden); if (document.hidden) $('panel').querySelector('video')?.pause(); aside('away', document.hidden); if (lost) lost = performance.now(); if (!document.hidden) sync(); });
/* 立体画面被系统收走：还回来就自己重画；一直不还，就重新打开这一页。正在放文件、正在打字时不自动打开，只给按钮 */
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = performance.now(); });
cv.addEventListener('webglcontextrestored', () => { lost = 0; $('stuck').hidden = true; sun.shadow.map?.dispose(); sun.shadow.map = null; shineOn(); frame(); stir(2000); });
$('stuck').querySelector('button').onclick = () => location.reload();
setInterval(() => {
  unstick(); const now = performance.now(); if (halted) { if (now > sayT) $('say').hidden = true; idle(now); } if (!lost || document.hidden || now - lost < 6000 || !$('stuck').hidden) return;
  $('stuck').hidden = false; let t = 0; try { t = +sessionStorage.getItem('shijian-again') || 0; if (sending.length || $('text').value || Date.now() - t < 12e4) return; sessionStorage.setItem('shijian-again', Date.now()); } catch { return; } location.reload();
}, 1000);
await openPacks(); await breathe();
await Promise.all([readCal(), freshNews(true)]); petToy(); snd.pet(me().sound || CAT_SOUND); await furnishRoom(S.room.style, true); if (S.room.kind && S.room.kind !== kindOf()) setTimeout(() => say(_('原来那只宠物的文件不见了，先由小猫看家。'), 8000), 9000); findBlocks(); frame(); await breathe(); if (R.compileAsync) await Promise.race([R.compileAsync(scene, cam), new Promise(r => setTimeout(r, 4000))]).catch(() => {}); R.render(scene, cam); stir(3000); $('load').remove(); if (!S.room.roomName) hello(true); else { const c = openBox().filter(i => i.due.startsWith(day())).length + calItems(day()).filter(e => e.due.startsWith(day())).length, t = S.pet.day === day() ? S.pet : {}; setTimeout(freshCal, 5000); const up = justUpdated(); if (up) setTimeout(() => { if (!isOut() && !flying && !open) thanks(); }, 1800); else setTimeout(freshNews, 9000); say(letterNew() ? _('有你的一封信，在门口。') : c ? _('回来啦。今天盒子里有 {0} 件事。', c) : t.pat ? _('回来啦。') : _('回来啦。今天还没摸我呢。'), 8000); if (isOut()) { vanish(); say(noteSays(), 8000); } else if (S.out && !S.out.seen) { say(_('我回来了！有东西给你看，点我。'), 9000); hearts(3); } mail(); if (!up && newsDue()) bringNews(true); if (opts.letter) { news = { ...sampleNews }; bringNews(true); } }
at('wall').forEach(i => picOf(i.id)); readBooks();  { const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; if (zone && S.room.zone !== zone) { S.room.zone = zone; api.setRoom({ zone }).catch(() => {}); } } readSkills().then(() => { if (abilities.length) setTimeout(async () => { const s = unseen()[0]; if (s) announce(s); else { await autoSkills('enter'); if (!unseen().length) autoSkills('daily'); } }, 9000); }); requestAnimationFrame(loop);
if (S.room.roomName) { names(6000); const s = keep1(STEP); if (s === 'photo') setTimeout(whenFree, 2500, () => askPhoto(() => {}, () => {})); else if (s) setTimeout(whenFree, 4000, () => tour(() => {})); }
return { snd, V, view, zoom, pose, cam,  menu, names, glide, closer, get tall() { return tall; }, get quality() { return ql; }, get lite() { return lite; }, arrange, putPiece, scr, scene, R, step, use, pet, drop, sync, get S() { return S; }, get flying() { return flying; }, cat, panel, flip, set hold(v) { hold = v; if (!v) requestAnimationFrame(loop); } };
}

return { room };
})();
export const { room } = ROOM;
