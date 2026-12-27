// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 宠物出门回来讲的小故事和小笑话，每只有自己的口气。只往后加，不要改次序：房间记着讲到第几个。
const TALES = {
"cat": [
{
"hans": "我在墙头坐了一下午。有只麻雀跟我说，它也在等一个人回家。后来我们都没等到，就一起看了日落。",
"hant": "我在牆頭坐了一下午。有隻麻雀跟我說，它也在等一個人回家。後來我們都沒等到，就一起看了日落。",
"en": "I sat on a wall all afternoon. A sparrow told me it was waiting for someone to come home, too. No one came, so we watched the sunset together."
},
{
"hans": "巷口的面馆今天换了新招牌，老招牌靠在墙边。我在它旁边睡了一会儿，让它知道还有人记得它。",
"hant": "巷口的麵館今天換了新招牌，老招牌靠在牆邊。我在它旁邊睡了一會兒，讓它知道還有人記得它。",
"en": "The noodle shop on the corner has a new sign. The old one was leaning by the wall. I napped beside it for a while, so it would know someone remembers."
},
{
"hans": "我跟一只纸箱对看了很久。它没说话，我也没说话。最后我坐了进去，我们就算认识了。",
"hant": "我跟一隻紙箱對看了很久。它沒說話，我也沒說話。最後我坐了進去，我們就算認識了。",
"en": "I stared at a cardboard box for a long time. It said nothing. I said nothing. Then I sat in it, and now we know each other."
},
{
"hans": "今天的风很大，把一片叶子从街头送到街尾。我一路跟着，到了才发现，它只是想换个地方晒太阳。",
"hant": "今天的風很大，把一片葉子從街頭送到街尾。我一路跟著，到了才發現，它只是想換個地方曬太陽。",
"en": "The wind was strong today. It carried a leaf from one end of the street to the other. I followed it all the way. It only wanted a new place to sit in the sun."
},
{
"hans": "我去屋顶数了烟囱，一共七个。第八个动了一下，原来是另一只猫。",
"hant": "我去屋頂數了煙囪，一共七個。第八個動了一下，原來是另一隻貓。",
"en": "I went up on the roof and counted seven chimneys. The eighth one moved. It was another cat."
},
{
"hans": "有个小孩把冰淇淋掉在地上，哭得很伤心。我在他旁边坐下，他就不哭了，开始担心我会去舔。我没舔。真的。",
"hant": "有個小孩把冰淇淋掉在地上，哭得很傷心。我在他旁邊坐下，他就不哭了，開始擔心我會去舔。我沒舔。真的。",
"en": "A child dropped an ice cream and cried hard. I sat down beside him, and he stopped crying, because he was worried I would lick it. I did not. Really."
},
{
"hans": "图书馆的窗台很暖。里面的人都不说话，翻书的声音像下小雨。我听了三场雨，才回来。",
"hant": "圖書館的窗臺很暖。裡面的人都不說話，翻書的聲音像下小雨。我聽了三場雨，才回來。",
"en": "The library windowsill is warm. Nobody inside talks, and the pages sound like light rain. I listened to three rains before I came home."
},
{
"hans": "水沟边有一块圆石头，我每次经过都摸一下。今天它不在原来的地方，可能也出门去了。",
"hant": "水溝邊有一塊圓石頭，我每次經過都摸一下。今天它不在原來的地方，可能也出門去了。",
"en": "There is a round stone by the ditch, and I pat it every time I pass. Today it was not in its place. Perhaps it went out as well."
},
{
"hans": "月亮很早就出来了，太阳还没走。它们隔着整片天看了对方一眼，谁也没有先开口。",
"hant": "月亮很早就出來了，太陽還沒走。它們隔著整片天看了對方一眼，誰也沒有先開口。",
"en": "The moon came out early, before the sun had left. They looked at each other across the whole sky, and neither spoke first."
},
{
"hans": "隔壁的老先生每天给一盆花浇水。花早就谢了，他还在浇。我想，他等的可能是明年。",
"hant": "隔壁的老先生每天給一盆花澆水。花早就謝了，他還在澆。我想，他等的可能是明年。",
"en": "The old man next door waters a flowerpot every day. The flowers are long gone, and he still waters it. I think he is waiting for next year."
}
],
"dog": [
{
"hans": "我今天交了三个朋友！一只柯基，一个邮差，还有一根很好的树枝。树枝我本来要带回来给你，可是门太窄了。",
"hant": "我今天交了三個朋友！一隻柯基，一個郵差，還有一根很好的樹枝。樹枝我本來要帶回來給你，可是門太窄了。",
"en": "I made three friends today! A corgi, a postman, and a very good stick. I wanted to bring you the stick, but the door was too narrow."
},
{
"hans": "我追一只蝴蝶，追到公园另一头。它停下来等我，我也停下来了。原来我们都不知道追到以后要做什么。",
"hant": "我追一隻蝴蝶，追到公園另一頭。它停下來等我，我也停下來了。原來我們都不知道追到以後要做什麼。",
"en": "I chased a butterfly right across the park. It stopped and waited for me, so I stopped, too. Neither of us knew what came after the catching."
},
{
"hans": "有个人坐在长椅上叹气，我就坐到他脚边。他摸了我四下，第四下的时候笑了。我数过的！",
"hant": "有個人坐在長椅上嘆氣，我就坐到他腳邊。他摸了我四下，第四下的時候笑了。我數過的！",
"en": "A man was sighing on a bench, so I sat by his feet. He patted me four times. On the fourth he smiled. I counted!"
},
{
"hans": "我在沙坑里挖了一个很深的洞，想看看底下有什么。底下还是沙。但是洞很棒，我很满意。",
"hant": "我在沙坑裡挖了一個很深的洞，想看看底下有什麼。底下還是沙。但是洞很棒，我很滿意。",
"en": "I dug a very deep hole in the sandpit to see what was at the bottom. More sand. But it was a great hole, and I am pleased with it."
},
{
"hans": "今天的水洼特别大，我跳进去三次。第一次是不小心，后面两次不是。",
"hant": "今天的水窪特別大，我跳進去三次。第一次是不小心，後面兩次不是。",
"en": "There was an extra big puddle today. I jumped in three times. The first was an accident. The other two were not."
},
{
"hans": "面包店的门一开，整条街都香了。我在门口坐得特别乖，老板娘说我是今天最好的客人。我什么都没买。",
"hant": "麵包店的門一開，整條街都香了。我在門口坐得特別乖，老闆娘說我是今天最好的客人。我什麼都沒買。",
"en": "When the bakery door opened, the whole street smelled good. I sat very nicely outside, and the baker said I was the best customer of the day. I bought nothing."
},
{
"hans": "我遇到一只很老的狗。它走得很慢，我也走得很慢。它说年轻的时候也很快，我说现在这样看得比较清楚。",
"hant": "我遇到一隻很老的狗。它走得很慢，我也走得很慢。它說年輕的時候也很快，我說現在這樣看得比較清楚。",
"en": "I met a very old dog. It walked slowly, so I walked slowly. It said it used to be fast. I said you see more this way."
},
{
"hans": "我听见你的脚步声，跑过去一看，不是你。后来又听见三次，都不是。所以我就先回来了，家里的一定是。",
"hant": "我聽見你的腳步聲，跑過去一看，不是你。後來又聽見三次，都不是。所以我就先回來了，家裡的一定是。",
"en": "I heard your footsteps and ran to see. It was not you. I heard them three more times, and none were you. So I came home, where they always are."
},
{
"hans": "公园的喷泉忽然开了，所有的小孩都尖叫，我也叫了。这是我今天说得最好的一句话。",
"hant": "公園的噴泉忽然開了，所有的小孩都尖叫，我也叫了。這是我今天說得最好的一句話。",
"en": "The fountain in the park came on all at once. All the children screamed, and I barked. It was the best thing I said all day."
},
{
"hans": "我把球埋在一棵树下，然后忘了是哪一棵。没关系，现在每一棵树都可能有球，整个公园都变得很让人期待。",
"hant": "我把球埋在一棵樹下，然後忘了是哪一棵。沒關係，現在每一棵樹都可能有球，整個公園都變得很讓人期待。",
"en": "I buried my ball under a tree and forgot which one. That is fine. Now every tree might have a ball, and the whole park is something to look forward to."
}
],
"joke": [
{
"hans": "书架去看医生。医生问：哪里不舒服？书架说：心里装了太多事，每一件都没看完。",
"hant": "書架去看醫生。醫生問：哪裡不舒服？書架說：心裡裝了太多事，每一件都沒看完。",
"en": "Why did the bookshelf go to the doctor? It had too many issues."
},
{
"hans": "有人问钟：你怎么走了一整天还在原地？钟说：我是原地上班的。",
"hant": "有人問鐘：你怎麼走了一整天還在原地？鐘說：我是原地上班的。",
"en": "Someone asked the clock, “You have been running all day. Why are you still here?” The clock said, “I work from home.”"
},
{
"hans": "雨伞跟雨衣说：我压力很大，每次都是我撑着。",
"hant": "雨傘跟雨衣說：我壓力很大，每次都是我撐著。",
"en": "The umbrella said to the raincoat, “I am under a lot of pressure. I always have to hold things up.”"
},
{
"hans": "两根蜡烛聊天，一根说：最近怎么样？另一根说：还行，就是有点上火。",
"hant": "兩根蠟燭聊天，一根說：最近怎麼樣？另一根說：還行，就是有點上火。",
"en": "Two candles were talking. One asked, “Any plans tonight?” The other said, “I’m going out.”"
},
{
"hans": "枕头对闹钟说：你一开口，我就失去了一个朋友。",
"hant": "枕頭對鬧鐘說：你一開口，我就失去了一個朋友。",
"en": "The pillow said to the alarm clock, “Every time you speak, I lose a friend.”"
},
{
"hans": "小鱼问大鱼：你平常喜欢吃什么？大鱼说：我喜欢吃会问问题的。",
"hant": "小魚問大魚：你平常喜歡吃什麼？大魚說：我喜歡吃會問問題的。",
"en": "A small fish asked a big fish, “What do you like to eat?” The big fish said, “Fish who ask questions.”"
},
{
"hans": "饼干掉在地上，碎成两半。左边说：你还好吗？右边说：我也正想问你。",
"hant": "餅乾掉在地上，碎成兩半。左邊說：你還好嗎？右邊說：我也正想問你。",
"en": "A cookie fell and broke in two. The left half said, “Are you all right?” The right half said, “No, I’m half left.”"
},
{
"hans": "钥匙跟锁说：没有我你怎么办？锁说：安静。",
"hant": "鑰匙跟鎖說：沒有我你怎麼辦？鎖說：安靜。",
"en": "The key said to the lock, “What would you do without me?” The lock said, “Rest.”"
},
{
"hans": "冰箱的灯问：我关上门以后，还亮着吗？牛奶说：这个问题我们每天晚上都在讨论。",
"hant": "冰箱的燈問：我關上門以後，還亮著嗎？牛奶說：這個問題我們每天晚上都在討論。",
"en": "The fridge light asked, “When the door is shut, am I still on?” The milk said, “We talk about it every night.”"
},
{
"hans": "袜子洗完少了一只。剩下的那只说：它不是不见了，它只是去过单身生活。",
"hant": "襪子洗完少了一隻。剩下的那隻說：它不是不見了，它只是去過單身生活。",
"en": "One sock went missing in the wash. The other one said, “It is not lost. It is just single now.”"
},
{
"hans": "云问风：你要带我去哪里？风说：我也不知道，我只是走得比较有自信。",
"hant": "雲問風：你要帶我去哪裡？風說：我也不知道，我只是走得比較有自信。",
"en": "The cloud asked the wind, “Where are you taking me?” The wind said, “I have no idea. I just walk with confidence.”"
},
{
"hans": "我问石头要不要一起回家。它想了很久。它现在还在想。",
"hant": "我問石頭要不要一起回家。它想了很久。它現在還在想。",
"en": "I asked a stone if it wanted to come home with me. It thought about it for a long time. It is still thinking."
}
]
};
