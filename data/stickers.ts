export interface BuiltInSticker {
  id: string;
  labelBn: string;
  defaultColor: string;
  paths: Array<{
    d: string;
    mode: 'fill' | 'stroke';
    strokeWidth?: number;
    opacity?: number;
  }>;
}

export const BUILT_IN_STICKERS: BuiltInSticker[] = [
  {
    id: 'heart',
    labelBn: 'হৃদয়',
    defaultColor: '#8B1E24',
    paths: [
      {
        d: 'M50 86 C50 86 14 62 14 36 C14 22 25 13 37 13 C44 13 48 17 50 22 C52 17 56 13 63 13 C75 13 86 22 86 36 C86 62 50 86 50 86 Z',
        mode: 'fill',
      },
    ],
  },
  {
    id: 'broken-heart',
    labelBn: 'ভাঙা হৃদয়',
    defaultColor: '#8B1E24',
    paths: [
      {
        d: 'M46 84 C36 76 14 58 14 36 C14 22 25 13 37 13 C43 13 47 16 49 20 L43 34 L52 46 L42 60 L48 72 L46 84 Z',
        mode: 'fill',
      },
      {
        d: 'M54 84 L57 70 L49 58 L59 44 L51 32 L55 19 C57 15 61 13 66 13 C77 13 86 22 86 36 C86 58 64 76 54 84 Z',
        mode: 'fill',
      },
    ],
  },
  {
    id: 'rose',
    labelBn: 'গোলাপ',
    defaultColor: '#8B1E24',
    paths: [
      {
        d: 'M50 16 C39 16 32 23 32 33 C32 42 39 49 50 49 C61 49 68 42 68 33 C68 23 61 16 50 16 Z M50 23 C55 23 59 27 59 32 C59 37 55 41 50 41 C45 41 41 37 41 32 C41 27 45 23 50 23 Z',
        mode: 'stroke',
        strokeWidth: 4,
      },
      {
        d: 'M30 28 C25 36 28 52 50 56 C72 52 75 36 70 28',
        mode: 'stroke',
        strokeWidth: 4,
      },
      {
        d: 'M50 56 L50 88 M50 70 C40 68 33 63 31 56 M50 74 C60 72 67 67 69 60',
        mode: 'stroke',
        strokeWidth: 4,
      },
    ],
  },
  {
    id: 'flower',
    labelBn: 'ফুল',
    defaultColor: '#8B735E',
    paths: [
      {
        d: 'M50 14 C57 14 60 28 50 38 C40 28 43 14 50 14 Z',
        mode: 'fill',
        opacity: 0.85,
      },
      {
        d: 'M50 86 C57 86 60 72 50 62 C40 72 43 86 50 86 Z',
        mode: 'fill',
        opacity: 0.85,
      },
      {
        d: 'M14 50 C14 43 28 40 38 50 C28 60 14 57 14 50 Z',
        mode: 'fill',
        opacity: 0.85,
      },
      {
        d: 'M86 50 C86 43 72 40 62 50 C72 60 86 57 86 50 Z',
        mode: 'fill',
        opacity: 0.85,
      },
      {
        d: 'M24 24 C30 19 41 29 42 42 C29 41 19 30 24 24 Z',
        mode: 'fill',
        opacity: 0.65,
      },
      {
        d: 'M76 24 C81 30 71 41 58 42 C59 29 70 19 76 24 Z',
        mode: 'fill',
        opacity: 0.65,
      },
      {
        d: 'M24 76 C19 70 29 59 42 58 C41 71 30 81 24 76 Z',
        mode: 'fill',
        opacity: 0.65,
      },
      {
        d: 'M76 76 C70 81 59 71 58 58 C71 59 81 70 76 76 Z',
        mode: 'fill',
        opacity: 0.65,
      },
      {
        d: 'M50 42 A8 8 0 1 0 50 58 A8 8 0 1 0 50 42 Z',
        mode: 'fill',
      },
    ],
  },
  {
    id: 'feather',
    labelBn: 'পালক',
    defaultColor: '#8B735E',
    paths: [
      {
        d: 'M82 14 C56 16 32 34 22 60 L34 62 L26 70 C39 74 58 64 72 44 C78 35 82 24 82 14 Z',
        mode: 'stroke',
        strokeWidth: 4,
      },
      {
        d: 'M14 86 C26 70 46 46 76 20',
        mode: 'stroke',
        strokeWidth: 4,
      },
      {
        d: 'M40 48 L56 46 M49 38 L64 36 M33 58 L46 58',
        mode: 'stroke',
        strokeWidth: 3,
      },
    ],
  },
  {
    id: 'bird',
    labelBn: 'পাখি',
    defaultColor: '#171717',
    paths: [
      {
        d: 'M14 54 C26 36 42 36 50 48 C58 34 74 30 86 38 C72 42 62 50 50 62 C40 52 28 50 14 54 Z',
        mode: 'fill',
      },
    ],
  },
  {
    id: 'moon',
    labelBn: 'চাঁদ',
    defaultColor: '#D4A853',
    paths: [
      {
        d: 'M64 16 C43 18 28 34 28 54 C28 74 44 88 64 88 C72 88 79 85 84 81 C70 83 54 74 50 58 C46 42 54 26 68 18 C67 17 65 16 64 16 Z',
        mode: 'fill',
      },
    ],
  },
  {
    id: 'stars',
    labelBn: 'তারা',
    defaultColor: '#D4A853',
    paths: [
      {
        d: 'M50 14 L55 34 L75 39 L55 44 L50 64 L45 44 L25 39 L45 34 Z',
        mode: 'fill',
      },
      {
        d: 'M76 58 L79 68 L89 71 L79 74 L76 84 L73 74 L63 71 L73 68 Z',
        mode: 'fill',
        opacity: 0.8,
      },
      {
        d: 'M24 66 L26 73 L33 75 L26 77 L24 84 L22 77 L15 75 L22 73 Z',
        mode: 'fill',
        opacity: 0.7,
      },
    ],
  },
  {
    id: 'book',
    labelBn: 'বই',
    defaultColor: '#8B735E',
    paths: [
      {
        d: 'M14 26 C26 22 40 24 50 32 C60 24 74 22 86 26 L86 76 C74 72 60 74 50 80 C40 74 26 72 14 76 Z',
        mode: 'stroke',
        strokeWidth: 4,
      },
      {
        d: 'M50 32 L50 80 M24 40 L40 42 M24 52 L40 54 M60 42 L76 40 M60 54 L76 52',
        mode: 'stroke',
        strokeWidth: 3.5,
      },
    ],
  },
  {
    id: 'leaf',
    labelBn: 'পাতা',
    defaultColor: '#3E5F47',
    paths: [
      {
        d: 'M20 82 C20 46 42 20 82 18 C80 58 56 80 20 82 Z',
        mode: 'stroke',
        strokeWidth: 4,
      },
      {
        d: 'M14 88 C32 68 54 46 78 22 M40 62 L56 60 M52 50 L66 48 M44 58 L42 42',
        mode: 'stroke',
        strokeWidth: 3.5,
      },
    ],
  },
  {
    id: 'divider',
    labelBn: 'ডিভাইডার',
    defaultColor: '#8B735E',
    paths: [
      {
        d: 'M8 50 L38 50 M62 50 L92 50',
        mode: 'stroke',
        strokeWidth: 3.5,
      },
      {
        d: 'M50 41 L59 50 L50 59 L41 50 Z',
        mode: 'fill',
      },
    ],
  },
  {
    id: 'line-ornament',
    labelBn: 'অলংকরণ রেখা',
    defaultColor: '#8B1E24',
    paths: [
      {
        d: 'M10 50 C24 38 36 62 50 50 C64 38 76 62 90 50',
        mode: 'stroke',
        strokeWidth: 4,
      },
      {
        d: 'M50 36 A3.5 3.5 0 1 0 50 43 A3.5 3.5 0 1 0 50 36 Z M50 57 A3.5 3.5 0 1 0 50 64 A3.5 3.5 0 1 0 50 57 Z',
        mode: 'fill',
      },
    ],
  },
  {
    id: 'quote-marks',
    labelBn: 'উদ্ধৃতি চিহ্ন',
    defaultColor: '#8B1E24',
    paths: [
      {
        d: 'M20 56 C20 38 29 26 42 22 L45 29 C36 33 32 40 32 48 L43 48 L43 74 L20 74 Z',
        mode: 'fill',
      },
      {
        d: 'M56 56 C56 38 65 26 78 22 L81 29 C72 33 68 40 68 48 L79 48 L79 74 L56 74 Z',
        mode: 'fill',
      },
    ],
  },
];

export function getStickerById(id: string): BuiltInSticker | undefined {
  return BUILT_IN_STICKERS.find((s) => s.id === id);
}
