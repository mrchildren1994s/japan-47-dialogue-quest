/**
 * 15 Distinct Cat Coat Patterns (15 種不同花色貓咪主角)
 * Crisp, scalable inline SVG avatars with zero external image dependencies.
 */

export const CAT_BREEDS = [
  {
    id: 'orange_tabby',
    nameZh: '橘貓',
    nameJa: '茶トラ',
    tagline: '愛吃肉泥的陽光旅人',
    collar: '#E0462A',
    base: '#F59E0B',
    innerEar: '#FDBA74',
    eye: '#1E293B',
    pattern: 'tabby',
    stripe: '#B45309',
    muzzle: '#FEF3C7',
  },
  {
    id: 'calico',
    nameZh: '三花貓',
    nameJa: '三毛猫',
    tagline: '招財好運的和風旅貓',
    collar: '#DC2626',
    base: '#FFFFFF',
    innerEar: '#FBCFE8',
    eye: '#1E293B',
    pattern: 'calico',
    patch1: '#F97316',
    patch2: '#334155',
  },
  {
    id: 'tuxedo',
    nameZh: '賓士貓',
    nameJa: 'ハチワレ',
    tagline: '優雅有禮貌的八字瀏海',
    collar: '#2563EB',
    base: '#FFFFFF',
    innerEar: '#FDA4AF',
    eye: '#0F172A',
    pattern: 'tuxedo',
    patch1: '#1E293B',
  },
  {
    id: 'white',
    nameZh: '白貓',
    nameJa: '白猫',
    tagline: '如北海道初雪般純淨',
    collar: '#EC4899',
    base: '#FFFFFF',
    innerEar: '#FBCFE8',
    eye: '#2563EB',
    pattern: 'solid',
    outline: '#CBD5E1',
  },
  {
    id: 'black',
    nameZh: '黑貓',
    nameJa: '黒猫',
    tagline: '金眼閃亮的神秘探險家',
    collar: '#F59E0B',
    base: '#262B36',
    innerEar: '#475569',
    eye: '#FACC15',
    pattern: 'solid',
    cheek: '#F472B6',
    nose: '#F472B6',
  },
  {
    id: 'silver_tabby',
    nameZh: '銀虎斑貓',
    nameJa: 'サバトラ',
    tagline: '機靈敏捷的電車通',
    collar: '#0EA5E9',
    base: '#CBD5E1',
    innerEar: '#FBCFE8',
    eye: '#0F172A',
    pattern: 'tabby',
    stripe: '#475569',
    muzzle: '#F8FAFC',
  },
  {
    id: 'brown_tabby',
    nameZh: '棕虎斑貓',
    nameJa: 'キジトラ',
    tagline: '熱愛自然與古道散步',
    collar: '#10B981',
    base: '#B08968',
    innerEar: '#E6CCB2',
    eye: '#1E293B',
    pattern: 'tabby',
    stripe: '#5C3D24',
    muzzle: '#F5EBE0',
  },
  {
    id: 'siamese',
    nameZh: '暹羅貓',
    nameJa: 'シャム',
    tagline: '愛聊天的藍眼美食家',
    collar: '#8B5CF6',
    base: '#F5EFE6',
    innerEar: '#5C4033',
    eye: '#2563EB',
    pattern: 'point',
    point: '#5C4033',
  },
  {
    id: 'russian_blue',
    nameZh: '灰藍貓',
    nameJa: 'ロシアンブルー',
    tagline: '沉穩冷靜的綠眼紳士',
    collar: '#14B8A6',
    base: '#7E90A6',
    innerEar: '#B0BEC5',
    eye: '#10B981',
    pattern: 'solid',
    muzzle: '#94A3B8',
  },
  {
    id: 'tortie',
    nameZh: '玳瑁貓',
    nameJa: 'サビ猫',
    tagline: '獨一無二的溫暖琥珀花紋',
    collar: '#F59E0B',
    base: '#4A3728',
    innerEar: '#9C6644',
    eye: '#FBBF24',
    pattern: 'tortie',
    patch1: '#D97706',
    patch2: '#FDE68A',
  },
  {
    id: 'orange_white',
    nameZh: '橘白貓',
    nameJa: '茶白',
    tagline: '戴著橘帽子的貪吃小跟班',
    collar: '#EF4444',
    base: '#FFFFFF',
    innerEar: '#FDBA74',
    eye: '#1E293B',
    pattern: 'bicolor',
    patch1: '#FB923C',
  },
  {
    id: 'cow',
    nameZh: '乳牛貓',
    nameJa: '牛柄',
    tagline: '充滿好奇心的搞怪旅伴',
    collar: '#10B981',
    base: '#FFFFFF',
    innerEar: '#FBCFE8',
    eye: '#1E293B',
    pattern: 'cow',
    patch1: '#1E293B',
  },
  {
    id: 'cream',
    nameZh: '奶油貓',
    nameJa: 'クリーム',
    tagline: '溫柔軟萌的甜點控',
    collar: '#F472B6',
    base: '#FDE68A',
    innerEar: '#FBCFE8',
    eye: '#1E293B',
    pattern: 'tabby',
    stripe: '#D97706',
    muzzle: '#FFFBEB',
  },
  {
    id: 'ragdoll',
    nameZh: '布偶貓',
    nameJa: 'ラグドール',
    tagline: '蓬鬆軟綿的溫泉愛好者',
    collar: '#6366F1',
    base: '#F8FAFC',
    innerEar: '#94A3B8',
    eye: '#38BDF8',
    pattern: 'ragdoll',
    point: '#64748B',
  },
  {
    id: 'sakura',
    nameZh: '粉櫻招財貓',
    nameJa: '桜まねき',
    tagline: '限定櫻花色・旅途幸福滿分',
    collar: '#E11D48',
    base: '#FFF1F2',
    innerEar: '#F9A8D4',
    eye: '#1E293B',
    pattern: 'sakura',
    patch1: '#FBCFE8',
    patch2: '#F472B6',
  },
];

export function getCatById(id) {
  return CAT_BREEDS.find((c) => c.id === id) || CAT_BREEDS[0];
}

/**
 * Generates an expressive inline SVG portrait for any of the 15 cats.
 * @param {string} catId
 * @param {{ size?: number, mood?: 'normal'|'happy'|'eating', className?: string }} opts
 */
export function renderCatSvg(catId, { size = 64, mood = 'normal', className = '' } = {}) {
  const c = getCatById(catId);
  const clipId = `catClip_${c.id}_${Math.random().toString(36).slice(2, 7)}`;
  const strokeColor = c.outline || '#1E293B';
  const earStroke = '#1E293B';
  const noseColor = c.nose || '#F472B6';
  const cheekColor = c.cheek || '#FDA4AF';
  const whiskerColor = c.id === 'black' ? '#94A3B8' : '#475569';

  // Coat markings clipped inside the round cat head
  let markings = '';
  if (c.pattern === 'tabby') {
    markings = `
      <path d="M40 20 L42 32 M50 18 L50 31 M60 20 L58 32" stroke="${c.stripe}" stroke-width="4" stroke-linecap="round" opacity="0.88"/>
      <path d="M16 48 L28 50 M15 58 L26 58 M84 48 L72 50 M85 58 L74 58" stroke="${c.stripe}" stroke-width="3.6" stroke-linecap="round" opacity="0.75"/>
      <ellipse cx="50" cy="68" rx="18" ry="13" fill="${c.muzzle}" opacity="0.9"/>
    `;
  } else if (c.pattern === 'calico') {
    markings = `
      <ellipse cx="26" cy="34" rx="22" ry="20" fill="${c.patch1}"/>
      <ellipse cx="76" cy="38" rx="20" ry="19" fill="${c.patch2}"/>
      <circle cx="72" cy="72" r="10" fill="${c.patch1}" opacity="0.9"/>
    `;
  } else if (c.pattern === 'tuxedo') {
    markings = `
      <path d="M10 15 H90 V52 L50 38 L10 52 Z" fill="${c.patch1}"/>
    `;
  } else if (c.pattern === 'bicolor') {
    markings = `
      <path d="M10 14 H90 V46 Q68 38 50 45 Q32 38 10 46 Z" fill="${c.patch1}"/>
    `;
  } else if (c.pattern === 'cow') {
    markings = `
      <ellipse cx="28" cy="34" rx="17" ry="15" fill="${c.patch1}"/>
      <circle cx="74" cy="46" r="13" fill="${c.patch1}"/>
      <circle cx="32" cy="74" r="9" fill="${c.patch1}"/>
    `;
  } else if (c.pattern === 'point') {
    markings = `
      <ellipse cx="50" cy="59" rx="20" ry="14" fill="${c.point}" opacity="0.82"/>
      <ellipse cx="34" cy="52" rx="10" ry="8" fill="${c.point}" opacity="0.45"/>
      <ellipse cx="66" cy="52" rx="10" ry="8" fill="${c.point}" opacity="0.45"/>
    `;
  } else if (c.pattern === 'ragdoll') {
    markings = `
      <path d="M16 42 Q32 36 44 50 Q30 62 16 56 Z" fill="${c.point}" opacity="0.72"/>
      <path d="M84 42 Q68 36 56 50 Q70 62 84 56 Z" fill="${c.point}" opacity="0.72"/>
    `;
  } else if (c.pattern === 'tortie') {
    markings = `
      <circle cx="28" cy="40" r="14" fill="${c.patch1}" opacity="0.85"/>
      <circle cx="70" cy="34" r="12" fill="${c.patch2}" opacity="0.75"/>
      <circle cx="66" cy="68" r="13" fill="${c.patch1}" opacity="0.8"/>
      <circle cx="34" cy="68" r="9" fill="${c.patch2}" opacity="0.65"/>
    `;
  } else if (c.pattern === 'sakura') {
    markings = `
      <ellipse cx="28" cy="32" rx="18" ry="15" fill="${c.patch1}"/>
      <ellipse cx="74" cy="34" rx="16" ry="14" fill="${c.patch1}"/>
      <circle cx="50" cy="28" r="4.5" fill="${c.patch2}" opacity="0.85"/>
    `;
  } else if (c.muzzle) {
    markings = `<ellipse cx="50" cy="68" rx="15" ry="11" fill="${c.muzzle}" opacity="0.5"/>`;
  }

  // Ear fills match pattern nicely
  let leftEarFill = c.base;
  let rightEarFill = c.base;
  if (c.pattern === 'calico') {
    leftEarFill = c.patch1;
    rightEarFill = c.patch2;
  } else if (c.pattern === 'tuxedo' || c.pattern === 'bicolor') {
    leftEarFill = c.patch1;
    rightEarFill = c.patch1;
  } else if (c.pattern === 'cow') {
    leftEarFill = c.patch1;
    rightEarFill = c.base;
  } else if (c.pattern === 'point' || c.pattern === 'ragdoll') {
    leftEarFill = c.point;
    rightEarFill = c.point;
  } else if (c.pattern === 'sakura') {
    leftEarFill = c.patch1;
    rightEarFill = c.patch1;
  }

  // Eyes & Mouth by mood
  const eyeStroke = c.id === 'black' ? '#FACC15' : '#1E293B';
  let eyes = `
    <circle cx="36" cy="54" r="5" fill="${c.eye}"/>
    <circle cx="64" cy="54" r="5" fill="${c.eye}"/>
    <circle cx="34.5" cy="52" r="1.8" fill="#FFFFFF"/>
    <circle cx="62.5" cy="52" r="1.8" fill="#FFFFFF"/>
  `;
  let mouth = `
    <path d="M44 65 Q47 69 50 65 Q53 69 56 65" fill="none" stroke="${eyeStroke}" stroke-width="2.4" stroke-linecap="round"/>
  `;

  if (mood === 'happy' || mood === 'eating') {
    eyes = `
      <path d="M30 55 Q36 48 42 55" fill="none" stroke="${eyeStroke}" stroke-width="3" stroke-linecap="round"/>
      <path d="M58 55 Q64 48 70 55" fill="none" stroke="${eyeStroke}" stroke-width="3" stroke-linecap="round"/>
    `;
  }
  if (mood === 'eating') {
    mouth = `
      <ellipse cx="50" cy="68" rx="6" ry="5" fill="#FB7185" stroke="${eyeStroke}" stroke-width="2"/>
    `;
  }

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 100 100" class="cat-svg ${className}" aria-hidden="true">
      <defs>
        <clipPath id="${clipId}">
          <ellipse cx="50" cy="55" rx="36" ry="32"/>
        </clipPath>
      </defs>
      <!-- Ears -->
      <path d="M22 44 L18 14 L42 28 Z" fill="${leftEarFill}" stroke="${earStroke}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M78 44 L82 14 L58 28 Z" fill="${rightEarFill}" stroke="${earStroke}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M24 38 L22 21 L36 30 Z" fill="${c.innerEar}"/>
      <path d="M76 38 L78 21 L64 30 Z" fill="${c.innerEar}"/>

      <!-- Head Base -->
      <ellipse cx="50" cy="55" rx="36" ry="32" fill="${c.base}"/>
      <g clip-path="url(#${clipId})">
        ${markings}
      </g>
      <ellipse cx="50" cy="55" rx="36" ry="32" fill="none" stroke="${strokeColor === '#CBD5E1' ? '#334155' : earStroke}" stroke-width="3"/>

      <!-- Blush -->
      <ellipse cx="27" cy="63" rx="5.5" ry="3.2" fill="${cheekColor}" opacity="0.55"/>
      <ellipse cx="73" cy="63" rx="5.5" ry="3.2" fill="${cheekColor}" opacity="0.55"/>

      <!-- Eyes, Nose, Mouth -->
      ${eyes}
      <polygon points="47,60 53,60 50,63.5" fill="${noseColor}"/>
      ${mouth}

      <!-- Whiskers -->
      <path d="M12 56 L24 58 M12 63 L24 63 M88 56 L76 58 M88 63 L76 63" stroke="${whiskerColor}" stroke-width="2" stroke-linecap="round"/>

      <!-- Traveler Collar & Bell -->
      <path d="M28 82 Q50 92 72 82" fill="none" stroke="${c.collar}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="50" cy="88" r="5.5" fill="#FBBF24" stroke="#1E293B" stroke-width="2"/>
      <line x1="47.5" y1="88" x2="52.5" y2="88" stroke="#92400E" stroke-width="1.5"/>
    </svg>
  `;
}
