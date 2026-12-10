import { PostDesignState, PostTemplate } from '@/types/studio';

function makeState(partial: {
  templateId: string;
  decorationType: PostDesignState['decorationType'];
  decorationColor: string;
  decorationAccentColor: string;
  canvasSize?: PostDesignState['canvasSize'];
  text: Partial<PostDesignState['text']>;
  typography: Partial<PostDesignState['typography']>;
  background: Partial<PostDesignState['background']>;
  branding?: Partial<PostDesignState['branding']>;
  stickers?: PostDesignState['stickers'];
  literaryLayers?: PostDesignState['literaryLayers'];
}): PostDesignState {
  return {
    templateId: partial.templateId,
    decorationType: partial.decorationType,
    decorationColor: partial.decorationColor,
    decorationAccentColor: partial.decorationAccentColor,
    canvasSize: partial.canvasSize || 'square',
    text: {
      heading: '',
      body: '',
      subtitle: '',
      signature: '',
      footerNote: '',
      ...partial.text,
    },
    typography: {
      fontFamily: 'Noto Sans Bengali',
      fontSize: 40,
      autoFit: true,
      bold: false,
      italic: false,
      color: '#171717',
      accentColor: '#8B1E24',
      hasHighlight: false,
      highlightColor: '#8B1E24',
      align: 'center',
      lineHeight: 1.65,
      letterSpacing: 0,
      paragraphSpacing: 26,
      verticalAlign: 'center',
      verticalOffset: 0,
      maxWidthPercent: 78,
      ...partial.typography,
    },
    background: {
      mode: 'solid',
      color: '#F5F1EB',
      texture: 'none',
      imageOpacity: 1,
      overlayColor: '#000000',
      overlayOpacity: 0,
      ...partial.background,
    },
    branding: {
      showBrand: true,
      showTagline: false,
      brandName: 'অব্যক্ত উপাখ্যান',
      tagline: 'মনের কথা, জীবনের গল্প',
      color: '#8B735E',
      position: 'bottom-center',
      fontSize: 25,
      symbol: 'heart',
      ...partial.branding,
    },
    stickers: partial.stickers || [],
    ...(partial.literaryLayers ? { literaryLayers: partial.literaryLayers } : {}),
  };
}

export const BUILT_IN_TEMPLATES: PostTemplate[] = [
  // 1. Minimal Bengali typography (Classic)
  {
    id: 'minimal-bengali-typography',
    nameBn: 'নিঃশব্দ কবিতা',
    nameEn: 'Minimal Bengali Typography',
    collection: 'classic',
    category: 'কবিতা',
    descriptionBn: 'পরিষ্কার সাদা-ক্রিম পটভূমিতে মিনিমাল ও স্পষ্ট বাংলা টাইপোগ্রাফি।',
    isPopular: true,
    state: makeState({
      templateId: 'minimal-bengali-typography',
      decorationType: 'minimal-rule',
      decorationColor: '#171717',
      decorationAccentColor: '#8B1E24',
      text: {
        heading: 'নীরবতার ভাষা',
        body: 'সব কথা মুখে বলতে নেই,\nকিছু অনুভূতি চোখের নীরবতায়\nএবং না-বলা শব্দের ভাঁজেই\nসুন্দর হয়ে বেঁচে থাকে।',
        signature: '— অজানা পথিক',
      },
      typography: {
        fontFamily: 'Noto Sans Bengali',
        fontSize: 42,
        align: 'left',
        color: '#171717',
        accentColor: '#8B1E24',
        maxWidthPercent: 80,
      },
      background: {
        mode: 'solid',
        color: '#FAF8F5',
      },
      branding: {
        color: '#8B735E',
        position: 'bottom-left',
        symbol: 'feather',
      },
    }),
  },

  // 2. Classic cream paper (Classic)
  {
    id: 'classic-cream-paper',
    nameBn: 'পুরনো কাগজের চিঠি',
    nameEn: 'Classic Cream Paper',
    collection: 'classic',
    category: 'সাধারণ লেখা',
    descriptionBn: 'অব্যক্ত উপাখ্যানের সিগনেচার ক্রিম কাগজ ও ক্লাসিক ডাবল ফ্রেম।',
    isPopular: true,
    state: makeState({
      templateId: 'classic-cream-paper',
      decorationType: 'cream-quill-border',
      decorationColor: '#8B735E',
      decorationAccentColor: '#8B1E24',
      text: {
        heading: 'মনের ডায়েরি থেকে',
        body: 'মানুষ বদলে যায় না, সময়ের সাথে সাথে\nমানুষের অগ্রাধিকার আর প্রয়োজন বদলে যায়।\nতবুও কিছু স্মৃতি পুরনো কাগজের মতো\nহৃদয়ের কোণে আজও অক্ষত থাকে।',
      },
      typography: {
        fontFamily: 'Noto Serif Bengali',
        fontSize: 38,
        align: 'center',
        color: '#171717',
        accentColor: '#8B1E24',
        lineHeight: 1.75,
        maxWidthPercent: 74,
      },
      background: {
        mode: 'texture',
        color: '#F5F1EB',
        texture: 'cream-paper',
      },
      branding: {
        showTagline: true,
        color: '#8B1E24',
        symbol: 'heart',
      },
      stickers: [
        {
          id: 'st-feather-1',
          stickerId: 'feather',
          label: 'পালক',
          x: 50,
          y: 16,
          size: 54,
          rotation: -12,
          opacity: 0.72,
          color: '#8B735E',
        },
      ],
    }),
  },

  // 3. Deep red romantic (Color)
  {
    id: 'deep-red-romantic',
    nameBn: 'রক্তিম ভালোবাসা',
    nameEn: 'Deep Red Romantic',
    collection: 'color',
    category: 'প্রেম',
    descriptionBn: 'গভীর লাল পটভূমিতে আবেগঘন প্রেম ও ভালোবাসার পোস্টার।',
    isPopular: true,
    state: makeState({
      templateId: 'deep-red-romantic',
      decorationType: 'deep-red-rose-crest',
      decorationColor: '#F5F1EB',
      decorationAccentColor: '#E8C5B0',
      text: {
        heading: 'তুমি মানেই শান্তি',
        body: 'হাজার কোলাহলের মাঝেও\nযার কণ্ঠস্বর শুনলে মন শান্ত হয়ে যায়,\nসে মানুষটাই আসলে পৃথিবীর সবচেয়ে\nসুন্দর আশ্রয়।',
        subtitle: 'ভালোবাসার অব্যক্ত অনুভূতি',
      },
      typography: {
        fontFamily: 'Tiro Bangla',
        fontSize: 40,
        align: 'center',
        color: '#FAF6F0',
        accentColor: '#E8C5B0',
        lineHeight: 1.7,
        maxWidthPercent: 74,
      },
      background: {
        mode: 'solid',
        color: '#8B1E24',
      },
      branding: {
        color: '#F5E6DC',
        symbol: 'heart',
      },
    }),
  },

  // 4. Black and white emotional (Color)
  {
    id: 'black-white-emotional',
    nameBn: 'সাদাকালো অনুভূতি',
    nameEn: 'Black and White Emotional',
    collection: 'color',
    category: 'মন খারাপ',
    descriptionBn: 'গাঢ় কালো পটভূমিতে তীব্র বৈপরীত্যের আবেগী উক্তি কার্ড।',
    isPopular: true,
    state: makeState({
      templateId: 'black-white-emotional',
      decorationType: 'monochrome-editorial-split',
      decorationColor: '#FFFFFF',
      decorationAccentColor: '#FFFFFF',
      text: {
        heading: 'অভিমান নয়, নীরবতা',
        body: 'যখন কারও প্রতি অভিযোগ করতে করতে\nমন ক্লান্ত হয়ে পড়ে,\nতখন মানুষ ঝগড়া থামিয়ে দেয়\nআর নিজেকে গুটিয়ে নেয় নীরবতায়।',
      },
      typography: {
        fontFamily: 'Noto Sans Bengali',
        fontSize: 40,
        bold: true,
        align: 'left',
        color: '#FFFFFF',
        accentColor: '#D4D4D4',
        maxWidthPercent: 80,
      },
      background: {
        mode: 'texture',
        color: '#141414',
        texture: 'dark-matte',
      },
      branding: {
        color: '#B5B5B5',
        position: 'bottom-left',
        symbol: 'none',
      },
    }),
  },

  // 5. Sunset silhouette (Color)
  {
    id: 'sunset-silhouette',
    nameBn: 'গোধূলির ছায়া',
    nameEn: 'Sunset Silhouette',
    collection: 'color',
    category: 'বিচ্ছেদ',
    descriptionBn: 'সন্ধ্যার অস্তগামী সূর্য ও পাহাড়ের ছায়ার সাথে বিচ্ছেদের অনুভূতি।',
    state: makeState({
      templateId: 'sunset-silhouette',
      decorationType: 'sunset-horizon-silhouette',
      decorationColor: '#F5E6D3',
      decorationAccentColor: '#D97B48',
      text: {
        heading: 'গোধূলির বিদায়',
        body: 'কিছু সূর্যাস্ত আমাদের শিখিয়ে দিয়ে যায়,\nসব বিদায় মানেই শেষ নয়—\nতবুও বুকের ভেতর একটা শূন্যতা\nসন্ধ্যার মতোই গাঢ় হয়ে নামে।',
      },
      typography: {
        fontFamily: 'Noto Serif Bengali',
        fontSize: 38,
        align: 'center',
        color: '#FAF3EA',
        accentColor: '#F0B68A',
        verticalAlign: 'top',
        verticalOffset: 40,
        maxWidthPercent: 78,
      },
      background: {
        mode: 'solid',
        color: '#3A2322',
      },
      branding: {
        color: '#F5DFC8',
        symbol: 'feather',
      },
    }),
  },

  // 6. Rose and love (Classic)
  {
    id: 'rose-and-love',
    nameBn: 'গোলাপের উপাখ্যান',
    nameEn: 'Rose and Love',
    collection: 'classic',
    category: 'প্রেম',
    descriptionBn: 'কোমল গোলাপি-ক্রিম পটভূমিতে বোটানিক্যাল ফ্রেম ও গোলাপের অলংকরণ।',
    isPopular: true,
    state: makeState({
      templateId: 'rose-and-love',
      decorationType: 'rose-corner-botanical',
      decorationColor: '#8B1E24',
      decorationAccentColor: '#8B1E24',
      text: {
        heading: 'একটি গোলাপ, একটি চিঠি',
        body: 'ভালোবাসা মানে বড় কোনো প্রতিশ্রুতি নয়,\nপ্রতিদিন একসাথে চলার ছোট ছোট\nযত্ন আর বিশ্বাস।',
        signature: '— তোমারই',
      },
      typography: {
        fontFamily: 'Tiro Bangla',
        fontSize: 39,
        align: 'center',
        color: '#2B1618',
        accentColor: '#8B1E24',
        maxWidthPercent: 72,
      },
      background: {
        mode: 'solid',
        color: '#F8ECEC',
      },
      branding: {
        color: '#8B1E24',
        symbol: 'rose',
      },
      stickers: [
        {
          id: 'st-rose-1',
          stickerId: 'rose',
          label: 'গোলাপ',
          x: 50,
          y: 17,
          size: 62,
          rotation: 0,
          opacity: 0.85,
          color: '#8B1E24',
        },
      ],
    }),
  },

  // 7. Rainy window (Color)
  {
    id: 'rainy-window',
    nameBn: 'বৃষ্টিভেজা জানলা',
    nameEn: 'Rainy Window',
    collection: 'color',
    category: 'অভিমান',
    descriptionBn: 'নীলাভ-স্লেট জানলার কাঁচ ও বৃষ্টির ফোঁটায় অভিমানী কবিতা।',
    state: makeState({
      templateId: 'rainy-window',
      decorationType: 'rainy-window-panes',
      decorationColor: '#E4ECF2',
      decorationAccentColor: '#98B4C8',
      text: {
        heading: 'বৃষ্টির বিকেল',
        body: 'জানলার কাঁচে জমে থাকা বৃষ্টির ফোঁটার মতোই\nআমার কিছু অভিমান আজও\nতোমার অপেক্ষায় ঝরে পড়েনি।',
      },
      typography: {
        fontFamily: 'Hind Siliguri',
        fontSize: 38,
        align: 'center',
        color: '#EDF3F8',
        accentColor: '#A9C4D8',
        maxWidthPercent: 74,
      },
      background: {
        mode: 'solid',
        color: '#1D2B36',
      },
      branding: {
        color: '#B6C9D8',
        symbol: 'heart',
      },
    }),
  },

  // 8. Lonely person (Color)
  {
    id: 'lonely-person',
    nameBn: 'নিঃসঙ্গ পথিক',
    nameEn: 'Lonely Person',
    collection: 'color',
    category: 'মন খারাপ',
    descriptionBn: 'রাতের ল্যাম্পপোস্টের আলোয় একা দাঁড়িয়ে থাকা একাকীত্বের গল্প।',
    state: makeState({
      templateId: 'lonely-person',
      decorationType: 'lonely-streetlamp',
      decorationColor: '#E5DDD0',
      decorationAccentColor: '#E8C582',
      text: {
        heading: 'একাকী রাত',
        body: 'শহরজুড়ে এত আলো,\nএত মানুষের কোলাহল—\nতবুও দিনশেষে নিজের মনের কথা শোনার মতো\nকাউকে পাশে পাওয়া যায় না।',
      },
      typography: {
        fontFamily: 'Noto Sans Bengali',
        fontSize: 38,
        align: 'left',
        color: '#F2ECE1',
        accentColor: '#E8C582',
        verticalAlign: 'top',
        verticalOffset: 48,
        maxWidthPercent: 76,
      },
      background: {
        mode: 'solid',
        color: '#212326',
      },
      branding: {
        color: '#C7BFB1',
        position: 'bottom-left',
        symbol: 'none',
      },
    }),
  },

  // 9. Open book (Classic)
  {
    id: 'open-book',
    nameBn: 'খোলা বইয়ের পাতা',
    nameEn: 'Open Book',
    collection: 'classic',
    category: 'জীবনের গল্প',
    descriptionBn: 'বইয়ের পাতার মতো সাজানো দীর্ঘ জীবনগল্প ও প্রবন্ধ লেখার টেমপ্লেট।',
    isPopular: true,
    state: makeState({
      templateId: 'open-book',
      decorationType: 'open-book-pages',
      decorationColor: '#5D4B3E',
      decorationAccentColor: '#8B735E',
      canvasSize: 'portrait',
      text: {
        heading: 'জীবনের এক অধ্যায়',
        subtitle: 'পৃষ্ঠা নং — ২৪',
        body: 'জীবন কোনো গল্পের বই নয় যে পছন্দ না হলে পাতা উল্টে দেওয়া যাবে।\n\nএখানে প্রতিটি অধ্যায়ের দুঃখ, ভুল আর সংগ্রাম থেকেই জন্ম নেয় আগামীর পরিণত মানুষটি।',
      },
      typography: {
        fontFamily: 'Noto Serif Bengali',
        fontSize: 36,
        align: 'center',
        color: '#26201B',
        accentColor: '#8B1E24',
        lineHeight: 1.75,
        maxWidthPercent: 74,
      },
      background: {
        mode: 'texture',
        color: '#F3ECE1',
        texture: 'cream-paper',
      },
      branding: {
        showTagline: true,
        color: '#8B735E',
        symbol: 'feather',
      },
    }),
  },

  // 10. Vintage letter (Classic)
  {
    id: 'vintage-letter',
    nameBn: 'সোনালি চিঠির খাম',
    nameEn: 'Vintage Letter',
    collection: 'classic',
    category: 'অভিমান',
    descriptionBn: 'ডাকটিকিট, সিলমোহর ও ডায়েরি লাইনের ভিন্টেজ চিঠির আবহ।',
    state: makeState({
      templateId: 'vintage-letter',
      decorationType: 'vintage-letter-seal',
      decorationColor: '#6E5A47',
      decorationAccentColor: '#8B1E24',
      text: {
        heading: 'প্রিয় মানুষ,',
        body: 'তুমি হয়তো জানবেও না,\nতোমার এক মুহূর্তের অবহেলা\nকারও সারা দিনের হাসি কেড়ে নেওয়ার জন্য\nযথেষ্ট ছিল।',
        signature: 'ইতি — সেই পুরনো আমি',
      },
      typography: {
        fontFamily: 'Tiro Bangla',
        fontSize: 36,
        align: 'left',
        color: '#2B221A',
        accentColor: '#8B1E24',
        lineHeight: 1.85,
        maxWidthPercent: 76,
      },
      background: {
        mode: 'texture',
        color: '#EFE6D5',
        texture: 'diary-lines',
      },
      branding: {
        color: '#6E5A47',
        position: 'bottom-left',
        symbol: 'heart',
      },
    }),
  },

  // 11. Nature and poetry (Color)
  {
    id: 'nature-and-poetry',
    nameBn: 'সবুজের ছায়ায়',
    nameEn: 'Nature and Poetry',
    collection: 'color',
    category: 'অনুপ্রেরণা',
    descriptionBn: 'গাঢ় অরণ্য সবুজে বোটানিক্যাল পাতার অলংকরণ ও প্রশান্তির বার্তা।',
    state: makeState({
      templateId: 'nature-and-poetry',
      decorationType: 'nature-branch',
      decorationColor: '#F5F1EB',
      decorationAccentColor: '#88A98E',
      text: {
        heading: 'নতুন ভোরের প্রতীক্ষা',
        body: 'শুকনো পাতা ঝরে গেলেই গাছ মরে যায় না,\nসে অপেক্ষা করে বসন্তের নতুন কুঁড়ির।\nতুমিও থেমে যেও না—তোমার সময়ও আসবে।',
      },
      typography: {
        fontFamily: 'Hind Siliguri',
        fontSize: 38,
        align: 'left',
        color: '#F5F1EB',
        accentColor: '#A9CCB0',
        maxWidthPercent: 76,
      },
      background: {
        mode: 'solid',
        color: '#1B3B2B',
      },
      branding: {
        color: '#C7DEC9',
        position: 'bottom-left',
        symbol: 'feather',
      },
    }),
  },

  // 12. Minimal quote card (Color)
  {
    id: 'minimal-quote-card',
    nameBn: 'মিনিমাল কোট কার্ড',
    nameEn: 'Minimal Quote Card',
    collection: 'color',
    category: 'অনুপ্রেরণা',
    descriptionBn: 'দৃঢ় বর্ডার ও বড় উদ্ধৃতি চিহ্নসহ আধুনিক কোট কার্ড।',
    isPopular: true,
    state: makeState({
      templateId: 'minimal-quote-card',
      decorationType: 'quote-card-frame',
      decorationColor: '#171717',
      decorationAccentColor: '#8B1E24',
      text: {
        body: 'নিজের মূল্য তখনই বুঝতে শিখবে,\nযখন অযথা সবার কাছে নিজেকে প্রমাণ করার\nঅভ্যাসটা ছেড়ে দেবে।',
        signature: '— সংগৃহীত',
      },
      typography: {
        fontFamily: 'Noto Sans Bengali',
        fontSize: 42,
        bold: true,
        align: 'center',
        color: '#171717',
        accentColor: '#8B1E24',
        maxWidthPercent: 74,
      },
      background: {
        mode: 'solid',
        color: '#FFFFFF',
      },
      branding: {
        color: '#171717',
        symbol: 'star',
      },
    }),
  },

  // 13. Long text editorial (Classic)
  {
    id: 'long-text-editorial',
    nameBn: 'দীর্ঘ গদ্য পাতা',
    nameEn: 'Long Text Editorial',
    collection: 'classic',
    category: 'বাস্তবতা',
    descriptionBn: 'বড় বাংলা লেখা, গল্প বা দীর্ঘ অনুভূতি সুন্দরভাবে সাজানোর এডিটোরিয়াল লেআউট।',
    state: makeState({
      templateId: 'long-text-editorial',
      decorationType: 'long-editorial-kicker',
      decorationColor: '#171717',
      decorationAccentColor: '#8B1E24',
      canvasSize: 'portrait',
      text: {
        heading: 'সময়ের কঠিন শিক্ষা',
        body: 'একটা বয়সের পর মানুষ বুঝতে পারে—সব সম্পর্কের নাম হয় না, আর সব ভালো লাগা পরিণতি পায় না।\n\nদিনশেষে যে মানুষটি আপনার নীরবতাকেও পড়তে পারে, তার চেয়ে আপন আর কেউ নেই। বাকি সবই সময়ের অতিথি মাত্র।',
      },
      typography: {
        fontFamily: 'Noto Serif Bengali',
        fontSize: 34,
        align: 'left',
        color: '#171717',
        accentColor: '#8B1E24',
        lineHeight: 1.75,
        paragraphSpacing: 28,
        maxWidthPercent: 82,
      },
      background: {
        mode: 'texture',
        color: '#F5F1EB',
        texture: 'cream-paper',
      },
      branding: {
        showTagline: true,
        color: '#8B735E',
        position: 'bottom-left',
        symbol: 'feather',
      },
    }),
  },

  // 14. Elegant border (Classic)
  {
    id: 'elegant-border',
    nameBn: 'রাজকীয় ফ্রেম',
    nameEn: 'Elegant Border',
    collection: 'classic',
    category: 'জীবনের গল্প',
    descriptionBn: 'সূক্ষ্ম কোণার অলংকরণ ও দ্বৈত বর্ডারে সাজানো মার্জিত ডিজাইন।',
    state: makeState({
      templateId: 'elegant-border',
      decorationType: 'royal-corner-filigree',
      decorationColor: '#8B735E',
      decorationAccentColor: '#8B1E24',
      text: {
        heading: 'কৃতজ্ঞতা ও ধৈর্য',
        body: 'ধৈর্য ধরা মানে কেবল অপেক্ষা করা নয়;\nঅপেক্ষার সময়টুকুতে নিজের মনকে\nশান্ত ও সুন্দর রাখাও এক ধরনের শক্তি।',
      },
      typography: {
        fontFamily: 'Noto Serif Bengali',
        fontSize: 40,
        align: 'center',
        color: '#1E1A17',
        accentColor: '#8B1E24',
        maxWidthPercent: 72,
      },
      background: {
        mode: 'solid',
        color: '#FAF7F2',
      },
      branding: {
        color: '#8B1E24',
        symbol: 'heart',
      },
    }),
  },

  // 15. Dark mode quote (Color)
  {
    id: 'dark-mode-quote',
    nameBn: 'রাতের ডায়েরি',
    nameEn: 'Dark Mode Quote',
    collection: 'color',
    category: 'বিচ্ছেদ',
    descriptionBn: 'অন্ধকার রাতের আকাশ, বাঁকা চাঁদ ও তারা নিয়ে গভীর আবেগের পোস্ট।',
    state: makeState({
      templateId: 'dark-mode-quote',
      decorationType: 'night-sky-crescent',
      decorationColor: '#F5F1EB',
      decorationAccentColor: '#E3C07B',
      text: {
        heading: 'রাতের চিঠি',
        body: 'সবাই ঘুমিয়ে পড়লে রাত গভীর হয়,\nআর ঠিক তখনই না-ভুলতে-পারা\nমানুষগুলোর কথা বেশি মনে পড়ে।',
      },
      typography: {
        fontFamily: 'Tiro Bangla',
        fontSize: 40,
        align: 'center',
        color: '#F5F1EB',
        accentColor: '#E3C07B',
        maxWidthPercent: 76,
      },
      background: {
        mode: 'texture',
        color: '#141518',
        texture: 'dark-matte',
      },
      branding: {
        color: '#B89F8D',
        symbol: 'star',
      },
    }),
  },

  // 16. Floral cream (Classic)
  {
    id: 'floral-cream',
    nameBn: 'ফুলের বাগান',
    nameEn: 'Floral Cream',
    collection: 'classic',
    category: 'প্রেম',
    descriptionBn: 'ফুলেল লতার সূক্ষ্ম ফ্রেম ও মমতাময় ভালোবাসার পঙ্‌ক্তি।',
    state: makeState({
      templateId: 'floral-cream',
      decorationType: 'floral-vine-frame',
      decorationColor: '#8B735E',
      decorationAccentColor: '#8B1E24',
      text: {
        heading: 'হৃদয়ের অন্দরমহল',
        body: 'যাকে মন থেকে ভালোবাসা যায়,\nতার কোনো ত্রুটি চোখে পড়ে না—\nবরং তার সবটুকুই নিজের করে আগলে রাখতে ইচ্ছে করে।',
      },
      typography: {
        fontFamily: 'Hind Siliguri',
        fontSize: 38,
        align: 'center',
        color: '#2A1D1B',
        accentColor: '#8B1E24',
        maxWidthPercent: 72,
      },
      background: {
        mode: 'texture',
        color: '#F7F2EA',
        texture: 'linen',
      },
      branding: {
        color: '#8B1E24',
        symbol: 'rose',
      },
    }),
  },

  // 17. Life story (Color)
  {
    id: 'life-story',
    nameBn: 'জীবনের অধ্যায়',
    nameEn: 'Life Story',
    collection: 'color',
    category: 'বাস্তবতা',
    descriptionBn: 'মাটি-বাদামি শিরোনাম পট্টি ও বেইজ মূল পাতার দ্বৈত রঙের গল্পকার্ড।',
    state: makeState({
      templateId: 'life-story',
      decorationType: 'life-story-split',
      decorationColor: '#171717',
      decorationAccentColor: '#5D4B3E',
      canvasSize: 'portrait',
      text: {
        heading: 'বাস্তবতার আয়না',
        body: 'পকেটে টাকা না থাকলে যেমন আপন মানুষ চেনা যায়,\nতেমনি বিপদে পড়লে বোঝা যায়\nকারা সত্যিই আপনার পাশে ছিল,\nআর কারা শুধুই সময়ের অভিনয় করছিল।',
      },
      typography: {
        fontFamily: 'Noto Sans Bengali',
        fontSize: 38,
        align: 'center',
        color: '#171717',
        accentColor: '#5D4B3E',
        verticalAlign: 'center',
        verticalOffset: 95,
        maxWidthPercent: 76,
      },
      background: {
        mode: 'solid',
        color: '#EFE8DF',
      },
      branding: {
        color: '#5D4B3E',
        symbol: 'feather',
      },
    }),
  },

  // 18. Simple monochrome (Color)
  {
    id: 'simple-monochrome',
    nameBn: 'নীরব একরঙা',
    nameEn: 'Simple Monochrome',
    collection: 'color',
    category: 'সাধারণ লেখা',
    descriptionBn: 'হালকা ধূসর-বেইজ ও কালো রঙে আধুনিক সুইস গ্রিড পোস্টার।',
    state: makeState({
      templateId: 'simple-monochrome',
      decorationType: 'swiss-monochrome-grid',
      decorationColor: '#171717',
      decorationAccentColor: '#8B1E24',
      text: {
        heading: 'একটি সহজ সত্য',
        body: 'জীবনটা খুব ছোট।\nরাগ, অভিমান আর অহংকার কমিয়ে\nপ্রিয় মানুষগুলোকে ভালোবাসতে শিখুন।',
      },
      typography: {
        fontFamily: 'Noto Sans Bengali',
        fontSize: 42,
        align: 'left',
        color: '#171717',
        accentColor: '#8B1E24',
        maxWidthPercent: 80,
      },
      background: {
        mode: 'solid',
        color: '#E6E2DC',
      },
      branding: {
        color: '#4A4640',
        position: 'bottom-left',
        symbol: 'none',
      },
    }),
  },
];

function makeLiteraryTemplate(config: {
  id: string;
  nameBn: string;
  nameEn: string;
  category: PostTemplate['category'];
  descriptionBn: string;
  decorationType: PostDesignState['decorationType'];
  heading: string;
  body: string;
  signature?: string;
  fontFamily?: PostDesignState['typography']['fontFamily'];
  isPopular?: boolean;
}): PostTemplate {
  return {
    id: config.id,
    nameBn: config.nameBn,
    nameEn: config.nameEn,
    collection: 'illustrated',
    category: config.category,
    descriptionBn: config.descriptionBn,
    isPopular: config.isPopular,
    state: makeState({
      templateId: config.id,
      decorationType: config.decorationType,
      decorationColor: '#8B1E24',
      decorationAccentColor: '#D9783B',
      canvasSize: 'portrait',
      text: {
        heading: config.heading,
        body: config.body,
        signature: config.signature || '',
      },
      typography: {
        fontFamily: config.fontFamily || 'Noto Serif Bengali',
        fontSize: 30,
        autoFit: true,
        align: 'center',
        color: '#171717',
        accentColor: '#8B1E24',
        lineHeight: 1.72,
        paragraphSpacing: 22,
        verticalAlign: 'center',
        maxWidthPercent: 80,
      },
      background: {
        mode: 'texture',
        color: '#F5F1EB',
        texture: 'cream-paper',
      },
      branding: {
        showBrand: true,
        showTagline: true,
        brandName: 'অব্যক্ত উপাখ্যান',
        tagline: 'মনের কথা, জীবনের গল্প',
        color: '#8B1E24',
        position: 'top-center',
        fontSize: 28,
        symbol: 'none',
      },
      literaryLayers: {
        enabled: true,
        showBorder: true,
        showTopBranches: true,
        showBottomScene: true,
        showMasthead: true,
        borderColor: '#8B1E24',
      },
    }),
  };
}

export const ILLUSTRATED_LITERARY_TEMPLATES: PostTemplate[] = [
  makeLiteraryTemplate({
    id: 'lit-01-nishongo-bikel',
    nameBn: 'নিঃসঙ্গ বিকেল',
    nameEn: 'Lonely Sunset',
    category: 'মন খারাপ',
    decorationType: 'lit-01-nishongo-bikel',
    descriptionBn: 'হ্রদের পাড়ে সূর্যাস্তের দিকে তাকিয়ে থাকা একাকী মানুষের জলরঙা সাহিত্যিক পোস্টার।',
    isPopular: true,
    heading: 'নিঃসঙ্গ বিকেলের গল্প',
    body: 'কিছু বিকেল এমন হয়, যখন চারপাশের বাতাসেও নীরবতা কথা বলে।\nহ্রদের জলে সূর্য ডুবে যাওয়ার মতো করেই অনেক না-বলা কথা মনের গভীরে ডুবে থাকে।\nকেউ জানে না, একা বসে থাকা মানুষটির বুকের ভেতর কতশত স্মৃতির ঢেউ আছড়ে পড়ে প্রতিদিন।',
  }),
  makeLiteraryTemplate({
    id: 'lit-02-shesh-chithi',
    nameBn: 'শেষ চিঠি',
    nameEn: 'The Last Letter',
    category: 'বিচ্ছেদ',
    decorationType: 'lit-02-shesh-chithi',
    descriptionBn: 'হাতে লেখা পুরনো চিঠি, গোলাপ, সিলমোহর ও লণ্ঠনের আলোয় আবেগময় ডিজাইন।',
    isPopular: true,
    fontFamily: 'Tiro Bangla',
    heading: 'না-পাঠানো শেষ চিঠি',
    body: 'খামের ভেতর আজও ভাঁজ করা আছে সেই চিঠি, যা কোনোদিন ডাকবাক্সে ফেলা হয়নি।\nরক্তিম গোলাপের পাপড়ি শুকিয়ে গেছে, কিন্তু কাগজের ভাঁজে তোমার নামের গন্ধ আজও তাজা।\nকখনো কখনো বিদায়ের চেয়ে না-বলা ভালোবাসাই মানুষের জীবনে সবচেয়ে ভারী হয়ে থাকে।',
    signature: '— তোমার পুরনো ডায়েরি',
  }),
  makeLiteraryTemplate({
    id: 'lit-03-brishtibheja-smriti',
    nameBn: 'বৃষ্টিভেজা স্মৃতি',
    nameEn: 'Rainy Memories',
    category: 'মন খারাপ',
    decorationType: 'lit-03-brishtibheja-smriti',
    descriptionBn: 'বৃষ্টিভেজা জানালা, দূরের কুয়াশাচ্ছন্ন গাছ ও নিঃসঙ্গ ছায়ামূর্তির স্নিগ্ধ চিত্র।',
    heading: 'বৃষ্টিভেজা স্মৃতির পাতা',
    body: 'বাইরে অঝোর বৃষ্টি নামলে ঘরের ভেতর পুরনো স্মৃতিগুলো বড্ড জেদি হয়ে ওঠে।\nজানালার কাঁচে জমে থাকা প্রতিটি জলকণা যেন এক-একটি না-বলা অভিমানের প্রতিচ্ছবি।\nবৃষ্টি থেমে গেলেও ভিজে যাওয়া মনের আকাশ থেকে মেঘ সহজে সরে যেতে চায় না।',
  }),
  makeLiteraryTemplate({
    id: 'lit-04-chander-opekkha',
    nameBn: 'চাঁদের অপেক্ষা',
    nameEn: 'Waiting Under the Moon',
    category: 'অভিমান',
    decorationType: 'lit-04-chander-opekkha',
    descriptionBn: 'জ্যোৎস্না রাতের হ্রদ, উড়ন্ত পাখি ও গাছের নিচে অপেক্ষমাণ মানুষের কাব্যিক দৃশ্য।',
    fontFamily: 'Tiro Bangla',
    heading: 'জ্যোৎস্নার নিচে অপেক্ষা',
    body: 'পূর্ণিমার চাঁদ যখন হ্রদের স্থির জলে নিজের ছায়া দেখে, তখন অপেক্ষাটাও সুন্দর হয়ে ওঠে।\nগাছের ছায়ায় দাঁড়িয়ে থাকা মানুষটি জানে, কিছু মানুষ ফিরে না এলেও তাদের জন্য মন পথ চেয়ে থাকে।\nঅভিমানের আকাশে জমে থাকা শব্দগুলোই একসময় নীরব কবিতায় রূপ নেয়।',
  }),
  makeLiteraryTemplate({
    id: 'lit-05-ostogami-golpo',
    nameBn: 'অস্তগামী গল্প',
    nameEn: 'Sunset River Story',
    category: 'জীবনের গল্প',
    decorationType: 'lit-05-ostogami-golpo',
    descriptionBn: 'অস্তগামী সূর্য, শান্ত নদী আর ছোট্ট নৌকার সিনেম্যাটিক গ্রামীণ আবহ।',
    isPopular: true,
    heading: 'অস্তগামী দিনের খাতা',
    body: 'নদীর বুকে ভেসে যাওয়া ছোট্ট নৌকার মতোই জীবন বয়ে চলে অজানা গন্তব্যের দিকে।\nসারাদিনের ক্লান্তি শেষে গোধূলির কমলা আলো যখন পানিতে মিশে যায়, তখন মনে হয় সব হারানোও বুঝি বৃথা নয়।\nপ্রতিটি সূর্যাস্ত আমাদের শিখিয়ে দিয়ে যায়—শান্ত হতে পারাই সবচেয়ে বড় শক্তি।',
  }),
  makeLiteraryTemplate({
    id: 'lit-06-oprokashito-odhyay',
    nameBn: 'অপ্রকাশিত অধ্যায়',
    nameEn: 'Unpublished Chapter',
    category: 'কবিতা',
    decorationType: 'lit-06-oprokashito-odhyay',
    descriptionBn: 'খোলা পুরনো বই, কলমের পালক ও জলপাই গাছের শাখায় সাজানো সাহিত্যিক পোস্টার।',
    isPopular: true,
    fontFamily: 'Noto Serif Bengali',
    heading: 'বইয়ের অপ্রকাশিত অধ্যায়',
    body: 'কিছু অধ্যায় কেবল নিজের জন্যই লেখা হয়, কোনো পাঠকের চোখে পড়ার জন্য নয়।\nসাদা পাতার ওপর কালির আঁচড়ে জমে থাকে জীবনের সবচেয়ে গোপন দীর্ঘশ্বাস আর ভালোবাসা।\nবইয়ের মলাট বন্ধ থাকলেও মনের ভেতর সেই পাতাগুলো আজও খোলা পড়ে আছে।',
  }),
  makeLiteraryTemplate({
    id: 'lit-07-harano-manush',
    nameBn: 'হারানো মানুষ',
    nameEn: 'The Lost Traveler',
    category: 'বিচ্ছেদ',
    decorationType: 'lit-07-harano-manush',
    descriptionBn: 'শূন্য গ্রামীণ মেঠোপথে একাকী হেঁটে চলা মানুষের মর্মস্পর্শী চিত্রকল্প।',
    heading: 'দূর পথের হারানো মানুষ',
    body: 'একসাথে হাঁটার কথা দিয়ে যারা মাঝপথে হাত ছেড়ে দেয়, তাদের অভাবটা পথের বাঁকে বাঁকে টের পাওয়া যায়।\nশূন্য মেঠোপথে নিজের ছায়াই তখন একমাত্র সঙ্গী হয়ে থাকে বহুদূর অবধি।\nমানুষ চলে গেলে শুধু শূন্যস্থান তৈরি হয় না, পুরো পৃথিবীটাই কেমন যেন নিস্তব্ধ হয়ে যায়।',
  }),
  makeLiteraryTemplate({
    id: 'lit-08-mayar-shohor',
    nameBn: 'মায়ার শহর',
    nameEn: 'City of Illusion',
    category: 'প্রেম',
    decorationType: 'lit-08-mayar-shohor',
    descriptionBn: 'ভিন্টেজ রাস্তার লণ্ঠন, ফুল ও সন্ধ্যার নরম আলোয় আবেগময় শহরের ছবি।',
    fontFamily: 'Tiro Bangla',
    heading: 'মায়ার শহরের সন্ধ্যা',
    body: 'এই ইট-পাথরের শহরের প্রতিটি ল্যাম্পপোস্টের নিচে কারও না কারও স্মৃতি আটকে আছে।\nসন্ধ্যার হলুদ আলো জ্বলে উঠলেই মনে পড়ে যায় তোমার সাথে হাঁটা অলিগলির কথা।\nশহরটা বদলে যায়নি, শুধু আমাদের পাশাপাশি হাঁটার বিকেলগুলো ইতিহাস হয়ে গেছে।',
  }),
  makeLiteraryTemplate({
    id: 'lit-09-shesh-bikeler-alo',
    nameBn: 'শেষ বিকেলের আলো',
    nameEn: 'Last Afternoon Light',
    category: 'অনুপ্রেরণা',
    decorationType: 'lit-09-shesh-bikeler-alo',
    descriptionBn: 'কমলা রঙের সূর্যাস্ত, হ্রদের প্রতিফলন ও দূরের অরণ্যের প্রশান্ত পরিবেশ।',
    heading: 'শেষ বিকেলের সোনালি আলো',
    body: 'দিন যতই কঠিন হোক না কেন, শেষ বিকেলের নরম আলো ঠিকই আশার বার্তা বয়ে আনে।\nদূরের পাহাড় আর শান্ত হ্রদের জলে সূর্যের শেষ কিরণ বলে দেয়—নতুন ভোরের আগে বিশ্রাম প্রয়োজন।\nনিজের ওপর বিশ্বাস রাখো, প্রতিটি আঁধারের ওপারেই অপেক্ষা করছে আলোর সকাল।',
  }),
  makeLiteraryTemplate({
    id: 'lit-10-obhimaner-janala',
    nameBn: 'অভিমানের জানালা',
    nameEn: 'Window of Sorrows',
    category: 'অভিমান',
    decorationType: 'lit-10-obhimaner-janala',
    descriptionBn: 'বৃষ্টির রাতে পুরনো কাঠের জানালা ও জ্বলন্ত মোমবাতির নিস্তব্ধ আবহ।',
    fontFamily: 'Noto Serif Bengali',
    heading: 'অভিমানের খোলা জানালা',
    body: 'মোমবাতির কাঁপতে থাকা শিখার মতোই মনের ভেতর কিছু অনুভূতি নিভে যাওয়ার ভয়ে জ্বলে থাকে।\nঅভিমান বড় অদ্ভুত—কাছের মানুষ ছাড়া কারও ওপর তা জন্মায় না, আবার মুখ ফুটে বলাও যায় না।\nরাতের জানালায় তাকিয়ে থাকা চোখগুলোই জানে নীরবে কতটা অপেক্ষা লুকানো থাকে।',
  }),
  makeLiteraryTemplate({
    id: 'lit-11-smritir-bagan',
    nameBn: 'স্মৃতির বাগান',
    nameEn: 'Garden of Memories',
    category: 'কবিতা',
    decorationType: 'lit-11-smritir-bagan',
    descriptionBn: 'ঝরা পাতা, ভিন্টেজ ফুল ও শান্ত বাগানের স্নিগ্ধ প্রাকৃতিক চিত্র।',
    fontFamily: 'Tiro Bangla',
    heading: 'স্মৃতির শান্ত বাগান',
    body: 'ঝরে পড়া প্রতিটি পাতার গায়ে লেখা থাকে একটি করে সুন্দর ঋতুর গল্প।\nস্মৃতির বাগানে কিছু ফুল আজও ফোটে, যাদের সুবাস কেবল মনের চোখেই অনুভব করা যায়।\nসময় অনেক কিছু কেড়ে নিলেও হৃদয়ের কোণে সাজানো সেই বাগান কখনো মলিন হয় না।',
  }),
  makeLiteraryTemplate({
    id: 'lit-12-opekkhar-prohor',
    nameBn: 'অপেক্ষার প্রহর',
    nameEn: 'Hours of Waiting',
    category: 'মন খারাপ',
    decorationType: 'lit-12-opekkhar-prohor',
    descriptionBn: 'বিশাল গাছের নিচে নির্জন বেঞ্চে বসে থাকা মানুষের আবেগঘন দৃশ্য।',
    heading: 'গাছতলার নির্জন বেঞ্চ',
    body: 'পাশের খালি জায়গাটা আজও একই রকম আছে, শুধু সেখানে বসার মানুষটি নেই।\nবড় গাছের ছায়ায় বসে থাকা প্রতিটি প্রহরে বাতাস যেন পুরনো কথাই কানে কানে শুনিয়ে যায়।\nকিছু অপেক্ষা কখনো শেষ হয় না—তবুও মানুষ ভালোবেসে সেই বেঞ্চেই ফিরে আসে।',
  }),
  makeLiteraryTemplate({
    id: 'lit-13-nirob-rat',
    nameBn: 'নীরব রাত',
    nameEn: 'Silent Night Sky',
    category: 'বাস্তবতা',
    decorationType: 'lit-13-nirob-rat',
    descriptionBn: 'গাঢ় নীল রাতের আকাশ, বাঁকা চাঁদ, পাখি ও উষ্ণ লণ্ঠনের আলো।',
    heading: 'নীরব রাতের আত্মকথা',
    body: 'পৃথিবী যখন ঘুমিয়ে পড়ে, তখন মানুষের আসল ভাবনাগুলো জেগে ওঠে তারা ভরা আকাশের নিচে।\nএকাকী লণ্ঠনের আলোয় বসে মানুষ বুঝতে শেখে—নিজের লড়াইটা শেষ পর্যন্ত নিজেকেই লড়তে হয়।\nরাতের নীরবতাই আমাদের সবচেয়ে সৎ শিক্ষক, যে মুখোশ খুলে আসল সত্যটা দেখিয়ে দেয়।',
  }),
  makeLiteraryTemplate({
    id: 'lit-14-oshomapto-bhalobasha',
    nameBn: 'অসমাপ্ত ভালোবাসা',
    nameEn: 'Unfinished Love',
    category: 'প্রেম',
    decorationType: 'lit-14-oshomapto-bhalobasha',
    descriptionBn: 'দূরে দাঁড়ানো দুটি ছায়ামূর্তি, ঝরে পড়া গোলাপের পাপড়ি ও পুরনো চিঠির গল্প।',
    isPopular: true,
    fontFamily: 'Tiro Bangla',
    heading: 'অসমাপ্ত ভালোবাসার উপাখ্যান',
    body: 'সব ভালোবাসা এক ছাদের নিচে পরিণতি পায় না—কিছু ভালোবাসা দূর থেকেই সুন্দর হয়ে বেঁচে থাকে।\nদুটি মানুষের মাঝে দূরত্ব বাড়লেও বাতাসে ভেসে থাকা গোলাপের পাপড়ির মতো স্মৃতি ঠিকই ছুঁয়ে যায়।\nঅপূর্ণতার মাঝেই হয়তো লুকিয়ে থাকে পৃথিবীর সবচেয়ে পবিত্র ভালোবাসার নাম।',
  }),
  makeLiteraryTemplate({
    id: 'lit-15-jiboner-golpo',
    nameBn: 'জীবনের গল্প',
    nameEn: 'Story of Life',
    category: 'জীবনের গল্প',
    decorationType: 'lit-15-jiboner-golpo',
    descriptionBn: 'গ্রামবাংলার সবুজ প্রান্তর, পুরনো চামড়ার বই ও সূর্যাস্তের চিরায়ত সাহিত্যিক রূপ।',
    isPopular: true,
    heading: 'জীবনের চিরায়ত গল্প',
    body: 'জীবনটা একটি পুরনো বইয়ের মতো—যার কিছু পাতা আনন্দের রোদে ঝলমলে, আবার কিছু পাতা চোখের জলে ভেজা।\nসবুজ প্রান্তরের শেষে সূর্য যেমন প্রতিদিন নতুন আশার কথা বলে, জীবনও তেমনি বারবার ঘুরে দাঁড়াতে শেখায়।\nপ্রতিটি অভিজ্ঞতা বুকে নিয়েই লেখা হয় আমাদের নিজস্ব অব্যক্ত উপাখ্যান।',
    signature: '— অব্যক্ত উপাখ্যান',
  }),
];

BUILT_IN_TEMPLATES.push(...ILLUSTRATED_LITERARY_TEMPLATES);

export function getTemplateById(id: string): PostTemplate | undefined {
  return BUILT_IN_TEMPLATES.find((t) => t.id === id);
}
