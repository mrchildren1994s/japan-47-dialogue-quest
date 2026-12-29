/**
 * Japanese Cat Snack / Treat Rewards Catalog
 * Awarded every time a player clears and unlocks a city on the Japan map!
 */

export const CAT_TREATS = [
  {
    id: 'salmon_churu',
    icon: '🐟',
    nameZh: '北海道鮭魚肉泥',
    nameJa: 'サーモンちゅ〜る',
    regionHint: '北海道・東北風味',
    desc: '鮮嫩鮭魚做成滑順肉泥，貓咪一聞到就狂奔過來！',
    reaction: 'にゃ〜！鮭魚肉泥最讚了！',
  },
  {
    id: 'tuna_churu',
    icon: '🍣',
    nameZh: '鮪魚鮮肉泥',
    nameJa: 'まぐろちゅ〜る',
    regionHint: '日本海港直送',
    desc: '經典不敗的鮪魚肉泥，連挑嘴貓都秒殺。',
    reaction: 'ごろごろ〜♪ 鮪魚超鮮甜！',
  },
  {
    id: 'bonito_flakes',
    icon: '🥢',
    nameZh: '柴魚片凍乾',
    nameJa: 'かつお節フリーズドライ',
    regionHint: '靜岡・高知名產',
    desc: '香氣撲鼻的無鹽貓用柴魚片，咬起來酥脆滿分。',
    reaction: 'シャクシャク！好香的柴魚味～',
  },
  {
    id: 'scallop_paste',
    icon: '🐚',
    nameZh: '干貝海鮮肉泥',
    nameJa: 'ほたて味ちゅ〜る',
    regionHint: '青森陸奧灣風味',
    desc: '濃郁帆立貝鮮味，給旅途辛苦的貓咪奢華犒賞。',
    reaction: 'うにゃ〜！干貝鮮味爆表！',
  },
  {
    id: 'grilled_sasami',
    icon: '🍗',
    nameZh: '炭烤雞胸肉丁',
    nameJa: '焼きささみ',
    regionHint: '九州地雞風味',
    desc: '低脂高蛋白的烤嫩雞柳，補充環島體力！',
    reaction: 'もぐもぐ！體力瞬間補滿喵！',
  },
  {
    id: 'niboshi_crisp',
    icon: '🐡',
    nameZh: '減鹽小魚乾',
    nameJa: '減塩にぼし',
    regionHint: '瀨戶內海風味',
    desc: '嚴選瀨戶內海小魚乾，富含鈣質又酥脆。',
    reaction: 'カリカリ！小魚乾越嚼越香！',
  },
  {
    id: 'sweet_shrimp',
    icon: '🦐',
    nameZh: '甘蝦鮮味肉條',
    nameJa: '甘エビおやつ',
    regionHint: '北陸富山灣風味',
    desc: '帶著甘甜海味的軟嫩小肉條，超適合邊走邊吃。',
    reaction: 'にゃんて美味しい！好想再吃一根！',
  },
  {
    id: 'crab_stick',
    icon: '🦀',
    nameZh: '松葉蟹風味肉絲',
    nameJa: 'かにかまスライス',
    regionHint: '山陰鳥取風味',
    desc: '撕成細絲的蟹肉風味點心，貓咪的夢幻下午茶。',
    reaction: 'ふわぁ〜蟹味點心太幸福了！',
  },
  {
    id: 'milk_pudding',
    icon: '🍮',
    nameZh: '貓咪鮮奶布丁',
    nameJa: '猫用ミルクプリン',
    regionHint: '牧場直送無乳糖',
    desc: '專為貓咪調配的無乳糖鮮奶布丁，綿密入口即化。',
    reaction: 'ぺろぺろ〜奶香味好溫柔喵！',
  },
  {
    id: 'tai_furikake',
    icon: '🐠',
    nameZh: '炙燒真鯛魚鬆',
    nameJa: '焼き鯛ふりかけ',
    regionHint: '愛媛宇和海風味',
    desc: '金黃香烤鯛魚鬆，慶祝過關必備的御祝點心。',
    reaction: 'お祝いだにゃ！為了下一城加油！',
  },
  {
    id: 'matatabi_dango',
    icon: '🍡',
    nameZh: '木天蓼三色丸子',
    nameJa: 'またたび団子',
    regionHint: '京都茶屋風限定',
    desc: '添加天然木天蓼粉的迷你貓用點心丸，吃完直接翻肚！',
    reaction: 'ごろにゃ〜ん♪ 太開心打滾了！',
  },
  {
    id: 'okinawa_jelly',
    icon: '🏝️',
    nameZh: '南國鰹魚肉凍',
    nameJa: '南国かつおゼリー',
    regionHint: '沖繩海島限定',
    desc: '清爽補水的鰹魚高湯肉凍，夏日旅遊最消暑。',
    reaction: 'つるん！冰冰涼涼超解渴喵！',
  },
];

const REGION_TREAT_POOL = {
  '北海道': ['salmon_churu', 'milk_pudding', 'scallop_paste'],
  '東北':   ['scallop_paste', 'salmon_churu', 'tuna_churu'],
  '關東':   ['tuna_churu', 'milk_pudding', 'grilled_sasami'],
  '中部':   ['sweet_shrimp', 'bonito_flakes', 'tuna_churu'],
  '關西':   ['matatabi_dango', 'niboshi_crisp', 'tuna_churu'],
  '中國':   ['crab_stick', 'niboshi_crisp', 'tai_furikake'],
  '四國':   ['bonito_flakes', 'tai_furikake', 'niboshi_crisp'],
  '九州':   ['grilled_sasami', 'tuna_churu', 'milk_pudding'],
  '沖繩':   ['okinawa_jelly', 'tuna_churu', 'tai_furikake'],
};

export function getTreatById(id) {
  return CAT_TREATS.find((t) => t.id === id) || CAT_TREATS[0];
}

/**
 * Deterministic regional treat for a given level so every city gives a fitting Japanese treat!
 */
export function getTreatForLevel(level) {
  const pool = REGION_TREAT_POOL[level.region] || ['salmon_churu', 'tuna_churu', 'bonito_flakes'];
  const pickId = pool[(level.id - 1) % pool.length];
  return getTreatById(pickId);
}

/**
 * Returns the cat's traveler rank based on total snacks fed & cities cleared.
 */
export function getCatRank(fedCount, clearedCount) {
  const pts = fedCount + clearedCount * 2;
  if (clearedCount >= 47) return '👑 日本制霸貓大王';
  if (pts >= 70) return '🏆 傳奇美食旅貓';
  if (pts >= 40) return '🌟 環島肉泥達人';
  if (pts >= 18) return '🎒 熟門熟路旅貓';
  if (pts >= 6)  return '🐾 初心者旅貓';
  return '🌱 剛出發的小旅貓';
}
