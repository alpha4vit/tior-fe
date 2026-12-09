import type {
  ProductDto,
  ProductVariantDto,
  ProductSpecsDto,
} from "@/types/catalog";

const BRICK_IMG = "/images/bento/bricks.jpeg";
const TILE_IMG = "/images/bento/bricks.jpeg";
const ACC_IMG = "/images/bento/accessories.jpeg";
const ACC_IMG_2 = "/images/bento/accessories3.jpg";
const FENCE_IMG = "/images/bento/fence.jpeg";
const GATE_IMG = "/images/bento/gates.jpeg";
const AUTO_IMG = "/images/bento/automation3.jpg";
const AUTO_IMG_2 = "/images/bento/automation.jpeg";
const MESH_IMG = "/images/bento/mesh-proflist.jpeg";

let variantSeq = 0;
function v(
  sku: string,
  colorName: string,
  swatchHex: string,
  surfaceFinish: string,
  priceByn: number,
  imageUrl: string,
  inStock = true,
  leadTimeDays?: number
): ProductVariantDto {
  return {
    id: `var-${String(++variantSeq).padStart(3, "0")}`,
    sku,
    colorName,
    swatchHex,
    surfaceFinish,
    priceByn,
    inStock,
    leadTimeDays,
    imageUrl,
  };
}

function p(
  id: string,
  slug: string,
  categorySlug: string,
  subcategorySlug: string,
  title: string,
  brand: string,
  baseUnit: ProductDto["baseUnit"],
  specs: ProductSpecsDto,
  variants: ProductVariantDto[],
  consumptionPerM2?: number,
  itemsPerPallet?: number
): ProductDto {
  return {
    id,
    slug,
    categorySlug,
    subcategorySlug,
    title,
    brand,
    baseUnit,
    consumptionPerM2,
    itemsPerPallet,
    specs,
    variants,
  };
}

export const MOCK_PRODUCTS: ProductDto[] = [
  // ---------- kirpich-i-bloki / kirpich ----------
  p(
    "prod-001",
    "kirpich-gipress-1nf",
    "kirpich-i-bloki",
    "kirpich/gipress",
    "Кирпич гиперпрессованный 1NF",
    "TIOR Build",
    "PCS",
    {
      dimensions: "250×120×65 мм",
      format: "1NF",
      strengthGrade: "M300",
      frostResistance: "F200",
      waterAbsorption: "6%",
      hollowness: "Пустотелый",
      weightKg: 3.6,
    },
    [
      v("GP-1NF-CH", "Чёрный графит", "#2B2B30", "Гладкий", 1.85, BRICK_IMG),
      v("GP-1NF-BA", "Баварская кладка", "#8A6F55", "Рельефный", 1.95, BRICK_IMG),
      v("GP-1NF-TE", "Терракота", "#A85B3C", "Матовый", 1.9, BRICK_IMG),
      v("GP-1NF-SL", "Слоновая кость", "#D8CFC0", "Гладкий", 1.85, BRICK_IMG, false, 14),
    ],
    51,
    672
  ),
  p(
    "prod-002",
    "kirpich-loft-ruchnoy",
    "kirpich-i-bloki",
    "kirpich/loft",
    "LOFT-кирпич ручной формовки",
    "TIOR Loft",
    "PCS",
    {
      dimensions: "250×120×65 мм",
      format: "1NF",
      strengthGrade: "M200",
      frostResistance: "F100",
      waterAbsorption: "18%",
      hollowness: "Пустотелый",
      weightKg: 3.4,
    },
    [
      v("LF-1NF-CR", "Крафт натуральный", "#7A5C42", "Ручная формовка", 4.2, BRICK_IMG),
      v("LF-1NF-SM", "Смоуд серый", "#5C5A55", "Ручная формовка", 4.4, BRICK_IMG),
      v("LF-1NF-OK", "Охра", "#B08050", "Колотый", 4.6, BRICK_IMG, false, 21),
    ],
    51,
    600
  ),
  p(
    "prod-003",
    "kirpich-klinker",
    "kirpich-i-bloki",
    "kirpich/klinker",
    "Кирпич клинкерный облицовочный",
    "TIOR Klinker",
    "PCS",
    {
      dimensions: "240×115×52 мм",
      format: "DF",
      strengthGrade: "M300",
      frostResistance: "F150",
      waterAbsorption: "3%",
      hollowness: "Пустотелый",
      weightKg: 2.4,
    },
    [
      v("KL-DF-CO", "Коралловый", "#C4674F", "Гладкий", 2.4, BRICK_IMG),
      v("KL-DF-SW", "Шведский красный", "#8E3B2F", "Матовый велюр", 2.55, BRICK_IMG),
      v("KL-DF-NG", "Ночной графит", "#1F2124", "Гладкий", 2.7, BRICK_IMG),
    ],
    60,
    840
  ),
  p(
    "prod-004",
    "kirpich-keramicheskiy",
    "kirpich-i-bloki",
    "kirpich/keramika",
    "Кирпич керамический рядовой",
    "TIOR Ceram",
    "PCS",
    {
      dimensions: "250×120×65 мм",
      format: "1NF",
      strengthGrade: "M200",
      frostResistance: "F50",
      waterAbsorption: "14%",
      hollowness: "Пустотелый",
      weightKg: 3.5,
    },
    [
      v("KR-1NF-RE", "Красный рядовой", "#9E3B2C", "Матовый", 1.6, BRICK_IMG),
      v("KR-1NF-BR", "Браун", "#6E4A33", "Матовый", 1.7, BRICK_IMG),
      v("KR-1NF-AM", "Античный", "#C9BCA8", "Матовый", 1.75, BRICK_IMG, false, 10),
    ],
    51,
    672
  ),
  p(
    "prod-005",
    "kirpich-t-brick",
    "kirpich-i-bloki",
    "kirpich/t-brick",
    "Т-кирпич / Lego-блок",
    "TIOR Modular",
    "PCS",
    {
      dimensions: "250×120×88 мм",
      format: "Т-кирпич",
      strengthGrade: "M300",
      frostResistance: "F200",
      waterAbsorption: "5%",
      hollowness: "Пустотелый",
      weightKg: 4.8,
    },
    [
      v("TB-T-GY", "Графит", "#33353A", "Гладкий", 2.1, BRICK_IMG),
      v("TB-T-SN", "Серый камень", "#9AA0A6", "Гладкий", 2.15, BRICK_IMG),
      v("TB-T-TR", "Терракот", "#B5623F", "Матовый", 2.2, BRICK_IMG),
    ],
    40,
    480
  ),
  p(
    "prod-006",
    "kirpich-ruchnaya-formovka",
    "kirpich-i-bloki",
    "kirpich/ruchnaya-formovka",
    "Кирпич ручной формовки",
    "TIOR Craft",
    "PCS",
    {
      dimensions: "250×120×65 мм",
      format: "1NF",
      strengthGrade: "M150",
      frostResistance: "F100",
      waterAbsorption: "16%",
      hollowness: "Пустотелый",
      weightKg: 3.3,
    },
    [
      v("RF-1NF-NM", "Натуральный микс", "#8A7A66", "Ручная формовка", 5.4, BRICK_IMG),
      v("RF-1NF-AD", "Адобе", "#A98A68", "Колотый", 5.6, BRICK_IMG, false, 18),
    ],
    51,
    600
  ),
  p(
    "prod-007",
    "kirpich-silikatny",
    "kirpich-i-bloki",
    "kirpich/silikatny",
    "Кирпич силикатный",
    "TIOR Silikat",
    "PCS",
    {
      dimensions: "250×120×88 мм",
      format: "1.4NF",
      strengthGrade: "M150",
      frostResistance: "F15",
      waterAbsorption: "11%",
      hollowness: "Пустотелый",
      weightKg: 4.1,
    },
    [
      v("SL-14-WH", "Белый", "#E8E6E0", "Гладкий", 0.95, BRICK_IMG),
      v("SL-14-GR", "Серый", "#B9BCBE", "Гладкий", 0.95, BRICK_IMG),
      v("SL-14-CR", "Кремовый", "#D9CDB4", "Гладкий", 0.98, BRICK_IMG),
    ],
    35,
    540
  ),

  // ---------- kirpich-i-bloki / bloki ----------
  p(
    "prod-008",
    "blok-peregorodka",
    "kirpich-i-bloki",
    "bloki/peregorodka",
    "Блок перегородочный",
    "TIOR Block",
    "PCS",
    {
      dimensions: "80×80×250 мм",
      format: "Блок 80",
      strengthGrade: "M50",
      frostResistance: "F35",
      waterAbsorption: "10%",
      hollowness: "Пустотелый",
      weightKg: 1.8,
    },
    [
      v("BP-80-GR", "Серый", "#9BA0A4", "Гладкий", 0.85, BRICK_IMG),
      v("BP-80-WH", "Белый", "#EDEDEA", "Гладкий", 0.85, BRICK_IMG),
    ],
    62.5,
    960
  ),
  p(
    "prod-009",
    "blok-dlya-stolbov",
    "kirpich-i-bloki",
    "bloki/stolby",
    "Блок для столбов забора",
    "TIOR Block",
    "PCS",
    {
      dimensions: "390×190×188 мм",
      format: "Блок 390",
      strengthGrade: "M200",
      frostResistance: "F150",
      waterAbsorption: "7%",
      hollowness: "Пустотелый",
      weightKg: 18,
    },
    [
      v("BS-390-GY", "Графит", "#3A3D42", "Гладкий", 4.9, BRICK_IMG),
      v("BS-390-SN", "Серый", "#A8ACB0", "Гладкий", 4.9, BRICK_IMG),
      v("BS-390-TC", "Терракот", "#B5623F", "Матовый", 5.1, BRICK_IMG),
    ],
    12.5,
    40
  ),
  p(
    "prod-010",
    "blok-zamkovyy",
    "kirpich-i-bloki",
    "bloki/zamok",
    "Блок с замковым соединением",
    "TIOR Block",
    "PCS",
    {
      dimensions: "390×190×188 мм",
      format: "Блок замок",
      strengthGrade: "M200",
      frostResistance: "F150",
      waterAbsorption: "7%",
      hollowness: "Пустотелый",
      weightKg: 19,
    },
    [
      v("BZ-390-GR", "Графит", "#33353A", "Гладкий", 5.3, BRICK_IMG),
      v("BZ-390-BE", "Бежевый", "#CFC4B0", "Матовый", 5.3, BRICK_IMG),
      v("BZ-390-MO", "Мокко", "#8A7358", "Матовый велюр", 5.5, BRICK_IMG, false, 12),
    ],
    12.5,
    40
  ),
  p(
    "prod-011",
    "blok-oblitsovka",
    "kirpich-i-bloki",
    "bloki/oblitsovka",
    "Блок облицовочный",
    "TIOR Block",
    "PCS",
    {
      dimensions: "240×115×52 мм",
      format: "DF",
      strengthGrade: "M250",
      frostResistance: "F150",
      waterAbsorption: "4%",
      hollowness: "Пустотелый",
      weightKg: 2.6,
    },
    [
      v("BO-DF-SW", "Шведский", "#7E352B", "Гладкий", 2.8, BRICK_IMG),
      v("BO-DF-BR", "Браун", "#5E4632", "Матовый велюр", 2.85, BRICK_IMG),
    ],
    60,
    840
  ),

  // ---------- kirpich-i-bloki / plitka ----------
  p(
    "prod-012",
    "plitka-klinkernaya",
    "kirpich-i-bloki",
    "plitka/klinker",
    "Плитка клинкерная",
    "TIOR Klinker",
    "M2",
    {
      dimensions: "240×52×14 мм",
      format: "Плитка",
      strengthGrade: "M300",
      frostResistance: "F150",
      waterAbsorption: "3%",
      hollowness: "Полнотелый",
      weightKg: 2.1,
    },
    [
      v("PK-CL-NG", "Ночной", "#26282C", "Гладкий", 18.5, TILE_IMG),
      v("PK-CL-CO", "Коралловый", "#C4674F", "Матовый", 18.5, TILE_IMG),
      v("PK-CL-GR", "Графит", "#3F4348", "Гладкий", 18.9, TILE_IMG, false, 10),
    ],
    1,
    undefined
  ),
  p(
    "prod-013",
    "plitka-pod-kirpich",
    "kirpich-i-bloki",
    "plitka/pod-kirpich",
    "Плитка под кирпич",
    "TIOR Facade",
    "M2",
    {
      dimensions: "240×52×18 мм",
      format: "Плитка",
      strengthGrade: "M250",
      frostResistance: "F100",
      waterAbsorption: "5%",
      hollowness: "Полнотелый",
      weightKg: 2.4,
    },
    [
      v("PP-BR-OK", "Охра", "#B08050", "Матовый", 14.2, TILE_IMG),
      v("PP-BR-SN", "Серый", "#8E9296", "Матовый", 14.2, TILE_IMG),
      v("PP-BR-TE", "Терракота", "#A85B3C", "Матовый", 14.5, TILE_IMG),
    ],
    1,
    undefined
  ),

  // ---------- komplektuyushchie / kryshki ----------
  p(
    "prod-014",
    "kryshka-na-stolb",
    "komplektuyushchie",
    "kryshki/standart",
    "Крышка на столб забора",
    "TIOR Caps",
    "PCS",
    {
      dimensions: "250×250×80 мм",
      format: "Крышка 250",
      frostResistance: "F150",
      weightKg: 6.5,
    },
    [
      v("KR-250-GR", "Графит", "#33353A", "Матовый велюр", 6.8, ACC_IMG),
      v("KR-250-SN", "Серый", "#9AA0A6", "Матовый", 6.8, ACC_IMG),
      v("KR-250-TE", "Терракот", "#B5623F", "Матовый", 7.1, ACC_IMG),
    ],
    undefined,
    64
  ),
  p(
    "prod-015",
    "kolpak-s-podsvetkoy",
    "komplektuyushchie",
    "kryshki/podsvetka",
    "Колпак на столб с подсветкой",
    "TIOR Caps",
    "PCS",
    {
      dimensions: "250×250×95 мм",
      format: "Колпак LED",
      frostResistance: "F150",
      weightKg: 7.2,
    },
    [
      v("KP-LED-WW", "Тёплый белый LED", "#FFE9C4", "Матовый", 14.9, ACC_IMG_2),
      v("KP-LED-HB", "Холодный белый LED", "#DCEEFF", "Матовый", 14.9, ACC_IMG_2, false, 14),
    ],
    undefined,
    48
  ),
  p(
    "prod-016",
    "parapet",
    "komplektuyushchie",
    "kryshki/parapet",
    "Парапет на забор",
    "TIOR Caps",
    "PCS",
    {
      dimensions: "2000×80×60 мм",
      format: "Парапет 2 м",
      frostResistance: "F150",
      weightKg: 4.2,
    },
    [
      v("PR-2M-GR", "Графит", "#33353A", "Матовый", 12.4, ACC_IMG),
      v("PR-2M-SN", "Серый", "#9AA0A6", "Матовый", 12.4, ACC_IMG),
      v("PR-2M-CO", "Кофейный", "#5C4632", "Матовый велюр", 12.9, ACC_IMG, false, 12),
    ],
    undefined,
    24
  ),

  // ---------- zabory ----------
  p(
    "prod-017",
    "zabor-zhalyuzi-angle-l-18",
    "zabory",
    "zhalyuzi",
    "Забор-жалюзи Angle L 1,8 м",
    "TIOR Fence",
    "M2",
    {
      dimensions: "1800×2500 мм",
      format: "Секция 2,5 м",
      frostResistance: "F150",
      weightKg: 22,
    },
    [
      v("ZL-AL-GR", "RAL 7024 Графит", "#383E42", "Матовый велюр", 48, FENCE_IMG),
      v("ZL-AL-CH", "RAL 8017 Шоколад", "#3F2E1F", "Матовый", 48, FENCE_IMG),
      v("ZL-AL-BK", "RAL 9005 Черный матовый", "#1A1A1A", "Матовый", 49.5, FENCE_IMG),
      v("ZL-AL-TD", "Принтек Темный дуб", "#4A3A28", "Декор", 52, FENCE_IMG, false, 10),
    ]
  ),
  p(
    "prod-018",
    "zabor-zhalyuzi-angle-l-20",
    "zabory",
    "zhalyuzi",
    "Забор-жалюзи Angle L 2,0 м",
    "TIOR Fence",
    "M2",
    {
      dimensions: "2000×2500 мм",
      format: "Секция 2,5 м",
      frostResistance: "F150",
      weightKg: 26,
    },
    [
      v("ZL-AL2-GR", "RAL 7024 Графит", "#383E42", "Матовый велюр", 54, FENCE_IMG),
      v("ZL-AL2-SV", "RAL 7016 Антрацит", "#383E42", "Матовый", 54, FENCE_IMG),
      v("ZL-AL2-WH", "RAL 9006 Белый алюминий", "#A5A9AD", "Велюр", 56, FENCE_IMG),
    ]
  ),
  p(
    "prod-019",
    "zabor-rancho-strong",
    "zabory",
    "rancho",
    "Забор Ранчо STRONG",
    "TIOR Ranch",
    "M2",
    {
      dimensions: "1800×2500 мм",
      format: "Секция 2,5 м",
      frostResistance: "F150",
      weightKg: 24,
    },
    [
      v("RN-ST-GR", "RAL 7024 Графит", "#383E42", "Матовый велюр", 38, FENCE_IMG),
      v("RN-ST-CH", "RAL 8017 Шоколад", "#3F2E1F", "Матовый", 38, FENCE_IMG),
      v("RN-ST-PR", "Принтек Дуб светлый", "#8A6F4D", "Декор", 44, FENCE_IMG, false, 14),
    ]
  ),
  p(
    "prod-020",
    "zabor-rancho-klinker-wood",
    "zabory",
    "rancho",
    "Ранчо KLINKER-WOOD",
    "TIOR Ranch",
    "M2",
    {
      dimensions: "1800×2500 мм",
      format: "Секция 2,5 м",
      frostResistance: "F150",
      weightKg: 28,
    },
    [
      v("RN-KW-TE", "Терракота клинкер", "#A85B3C", "Матовый", 58, FENCE_IMG),
      v("RN-KW-DR", "Темный дуб", "#4A3A28", "Декор", 58, FENCE_IMG),
      v("RN-KW-MO", "Мокко", "#7A5C42", "Декор", 62, FENCE_IMG, false, 12),
    ]
  ),
  p(
    "prod-021",
    "evro-shtaketnik-m-trapetsiya",
    "zabory",
    "evro-shtaketnik",
    "Евроштакетник М-трапеция",
    "TIOR Shtaketnik",
    "M2",
    {
      dimensions: "1800×25 мм",
      format: "Штакетник",
      frostResistance: "F150",
      weightKg: 9,
    },
    [
      v("ES-MT-GR", "RAL 7024 Графит", "#383E42", "Матовый велюр", 42, FENCE_IMG),
      v("ES-MT-WH", "RAL 9003 Сигнальный белый", "#E8E8E8", "Матовый", 42, FENCE_IMG),
      v("ES-MT-TD", "Принтек Темный дуб", "#4A3A28", "Декор", 48, FENCE_IMG),
    ]
  ),
  p(
    "prod-022",
    "zabor-glasssteel-prozrachny",
    "zabory",
    "glasssteel",
    "Glasssteel полностью прозрачный",
    "TIOR Glasssteel",
    "M2",
    {
      dimensions: "1800×1600 мм",
      format: "Стекло 8 мм",
      frostResistance: "F150",
      weightKg: 42,
    },
    [
      v("GS-PR-CL", "Прозрачное стекло", "#DCE8EE", "Глянец", 145, FENCE_IMG),
      v("GS-PR-FG", "Матовое стекло", "#C8D4DC", "Матовый", 152, FENCE_IMG, false, 21),
    ]
  ),
  p(
    "prod-023",
    "zabor-metalita-kombo",
    "zabory",
    "metalita",
    "Metalita комбинированный",
    "TIOR Metalita",
    "M2",
    {
      dimensions: "1800×2500 мм",
      format: "Секция 2,5 м",
      frostResistance: "F150",
      weightKg: 25,
    },
    [
      v("MT-CM-GR", "RAL 7024 Графит", "#383E42", "Матовый велюр", 52, FENCE_IMG),
      v("MT-CM-TD", "Принтек Темный дуб", "#4A3A28", "Декор", 57, FENCE_IMG),
    ]
  ),
  p(
    "prod-024",
    "zabor-keter-klassika",
    "zabory",
    "keter",
    "Keter классика",
    "TIOR Keter",
    "M2",
    {
      dimensions: "1800×2500 мм",
      format: "Секция 2,5 м",
      frostResistance: "F150",
      weightKg: 21,
    },
    [
      v("KT-KL-GR", "RAL 7024 Графит", "#383E42", "Матовый", 58, FENCE_IMG),
      v("KT-KL-CH", "RAL 8017 Шоколад", "#3F2E1F", "Матовый", 58, FENCE_IMG),
      v("KT-KL-WH", "RAL 9006 Белый", "#A5A9AD", "Велюр", 61, FENCE_IMG),
    ]
  ),

  // ---------- kirpich-i-bloki (additional) ----------
  p(
    "prod-025",
    "kirpich-klinker-berlin",
    "kirpich-i-bloki",
    "kirpich/klinker",
    "Клинкерный кирпич «Берлин»",
    "TIOR Klinker",
    "PCS",
    {
      dimensions: "240×115×52 мм",
      format: "DF",
      strengthGrade: "M300",
      frostResistance: "F150",
      waterAbsorption: "3%",
      hollowness: "Пустотелый",
      weightKg: 2.4,
    },
    [
      v("KB-DF-BR", "Берлин коричневый", "#6B3F2A", "Гладкий", 2.9, BRICK_IMG),
      v("KB-DF-SV", "Берлин серый", "#5A5E63", "Матовый велюр", 2.95, BRICK_IMG),
      v("KB-DF-NG", "Берлин ночной", "#232529", "Гладкий", 3.1, BRICK_IMG, false, 12),
    ],
    60,
    840
  ),
  p(
    "prod-026",
    "kirpich-loft-amsterdam",
    "kirpich-i-bloki",
    "kirpich/loft",
    "LOFT кирпич ручной формовки «Амстердам»",
    "TIOR Loft",
    "PCS",
    {
      dimensions: "250×120×65 мм",
      format: "1NF",
      strengthGrade: "M200",
      frostResistance: "F100",
      waterAbsorption: "18%",
      hollowness: "Пустотелый",
      weightKg: 3.4,
    },
    [
      v("LA-1NF-AD", "Амстердам адобе", "#A98A68", "Ручная формовка", 4.8, BRICK_IMG),
      v("LA-1NF-MU", "Амстердам мульти", "#8A7A66", "Колотый", 5.1, BRICK_IMG, false, 18),
    ],
    51,
    600
  ),
  p(
    "prod-027",
    "blok-zabornyy-kolotyy",
    "kirpich-i-bloki",
    "bloki/oblitsovka",
    "Блок заборный колотый",
    "TIOR Block",
    "PCS",
    {
      dimensions: "390×190×188 мм",
      format: "Блок 390",
      strengthGrade: "M250",
      frostResistance: "F150",
      waterAbsorption: "6%",
      hollowness: "Пустотелый",
      weightKg: 18.5,
    },
    [
      v("BK-390-GR", "Графит колотый", "#33353A", "Колотый", 5.8, BRICK_IMG),
      v("BK-390-SN", "Серый колотый", "#9AA0A6", "Колотый", 5.8, BRICK_IMG),
      v("BK-390-TE", "Терракот колотый", "#B5623F", "Колотый", 6.1, BRICK_IMG, false, 10),
    ],
    12.5,
    40
  ),
  p(
    "prod-028",
    "plitka-keramicheskaya",
    "kirpich-i-bloki",
    "plitka/keramika",
    "Плитка керамическая под кирпич",
    "TIOR Facade",
    "M2",
    {
      dimensions: "240×52×18 мм",
      format: "Плитка",
      strengthGrade: "M250",
      frostResistance: "F100",
      waterAbsorption: "5%",
      hollowness: "Полнотелый",
      weightKg: 2.4,
    },
    [
      v("PK-KR-RE", "Красный", "#9E3B2C", "Матовый", 11.8, TILE_IMG),
      v("PK-KR-BR", "Браун", "#6E4A33", "Матовый", 11.8, TILE_IMG),
      v("PK-KR-AM", "Античный", "#C9BCA8", "Матовый", 12.4, TILE_IMG),
    ],
    1,
    undefined
  ),

  // ---------- proflist-i-setka ----------
  p(
    "prod-029",
    "profnastil-s8",
    "proflist-i-setka",
    "proflist/c8",
    "Профнастил С8",
    "TIOR Prof",
    "M2",
    {
      dimensions: "1200×2000 мм",
      format: "С8",
      frostResistance: "F150",
      weightKg: 3.2,
    },
    [
      v("PF-C8-GR", "RAL 7024 Графит", "#383E42", "Матовый велюр", 7.4, MESH_IMG),
      v("PF-C8-WH", "RAL 9003 Белый", "#E8E8E8", "Матовый", 7.4, MESH_IMG),
      v("PF-C8-OC", "Оцинкованный", "#B8BEC4", "Гладкий", 6.9, MESH_IMG),
    ]
  ),
  p(
    "prod-030",
    "profnastil-ns35",
    "proflist-i-setka",
    "proflist/ns35",
    "Профнастил НС35",
    "TIOR Prof",
    "M2",
    {
      dimensions: "1250×2000 мм",
      format: "НС35",
      frostResistance: "F150",
      weightKg: 4.1,
    },
    [
      v("PF-NS-GR", "RAL 7024 Графит", "#383E42", "Матовый велюр", 8.9, MESH_IMG),
      v("PF-NS-BR", "RAL 8017 Шоколад", "#3F2E1F", "Матовый", 8.9, MESH_IMG),
      v("PF-NS-OC", "Оцинкованный", "#B8BEC4", "Гладкий", 8.2, MESH_IMG),
    ]
  ),
  p(
    "prod-031",
    "proflist-pod-shtaketnik-ral",
    "proflist-i-setka",
    "pod-shtaketnik/ral",
    "Профлист под штакетник RAL",
    "TIOR Prof",
    "M2",
    {
      dimensions: "1250×2000 мм",
      format: "Под штакетник",
      frostResistance: "F150",
      weightKg: 3.8,
    },
    [
      v("PS-RL-GR", "RAL 7024 Графит", "#383E42", "Матовый", 9.6, MESH_IMG),
      v("PS-RL-CH", "RAL 8017 Шоколад", "#3F2E1F", "Матовый", 9.6, MESH_IMG),
      v("PS-RL-WH", "RAL 9006 Белый", "#A5A9AD", "Велюр", 10.1, MESH_IMG),
    ]
  ),
  p(
    "prod-032",
    "setka-3d-panel-2500",
    "proflist-i-setka",
    "setka/panel-3d",
    "3D-панель сварная 4 мм 2500×1730",
    "TIOR Setka",
    "M2",
    {
      dimensions: "2500×1730×4 мм",
      format: "Панель 3D",
      frostResistance: "F150",
      weightKg: 11.5,
    },
    [
      v("3D-P4-GR", "RAL 7024 Графит", "#383E42", "Полимер", 38, MESH_IMG),
      v("3D-P4-GN", "RAL 6005 Зеленый", "#0F4336", "Полимер", 38, MESH_IMG),
      v("3D-P4-BZ", "RAL 7035 Бежевый", "#B7B8B0", "Полимер", 39.5, MESH_IMG, false, 14),
    ]
  ),
  p(
    "prod-033",
    "setka-2d",
    "proflist-i-setka",
    "setka/2d",
    "Сетка 2D оградительная",
    "TIOR Setka",
    "M2",
    {
      dimensions: "2000×2500 мм",
      format: "Сетка 2D",
      frostResistance: "F150",
      weightKg: 4.6,
    },
    [
      v("2D-GR-GR", "RAL 7024 Графит", "#383E42", "Полимер", 22, MESH_IMG),
      v("2D-GR-WH", "RAL 9006 Белый", "#A5A9AD", "Полимер", 22, MESH_IMG),
      v("2D-GR-OC", "Оцинкованная", "#B8BEC4", "Гладкий", 19.5, MESH_IMG),
    ]
  ),

  // ---------- vorota-i-kalitki ----------
  p(
    "prod-034",
    "vorota-otkatnye-tior-ranch-4000",
    "vorota-i-kalitki",
    "otkatnye/s-relsom",
    "Откатные ворота TIOR Ranch 4000×2000",
    "TIOR Gates",
    "PCS",
    {
      dimensions: "4000×2000 мм",
      format: "Ворота",
      frostResistance: "F150",
      weightKg: 145,
    },
    [
      v("VO-RN-GR", "RAL 7024 Графит", "#383E42", "Матовый велюр", 1180, GATE_IMG),
      v("VO-RN-CH", "RAL 8017 Шоколад", "#3F2E1F", "Матовый", 1180, GATE_IMG),
      v("VO-RN-TD", "Принтек Темный дуб", "#4A3A28", "Декор", 1290, GATE_IMG, false, 14),
    ],
    undefined,
    undefined
  ),
  p(
    "prod-035",
    "vorota-raspashnye-dvuhstvorchatye",
    "vorota-i-kalitki",
    "raspashnye/dvuhstvorchatye",
    "Распашные ворота двухстворчатые 3000",
    "TIOR Gates",
    "PCS",
    {
      dimensions: "3000×2000 мм",
      format: "Ворота",
      frostResistance: "F150",
      weightKg: 120,
    },
    [
      v("VR-DV-GR", "RAL 7024 Графит", "#383E42", "Матовый", 890, GATE_IMG),
      v("VR-DV-CH", "RAL 8017 Шоколад", "#3F2E1F", "Матовый", 890, GATE_IMG),
    ]
  ),
  p(
    "prod-036",
    "vorota-sektsionnye-s-oknami",
    "vorota-i-kalitki",
    "sektsionnye/s-oknami",
    "Секционные ворота с окнами 2500",
    "TIOR Gates",
    "PCS",
    {
      dimensions: "2500×2125 мм",
      format: "Ворота",
      frostResistance: "F150",
      weightKg: 85,
    },
    [
      v("VS-OK-GR", "RAL 7024 Графит", "#383E42", "Матовый", 1450, GATE_IMG),
      v("VS-OK-WH", "RAL 9006 Белый", "#A5A9AD", "Велюр", 1480, GATE_IMG, false, 10),
    ]
  ),
  p(
    "prod-037",
    "kalitka-vstrechnaya",
    "vorota-i-kalitki",
    "vstrechnye/kalitka",
    "Калитка в раме под зашивку жалюзи",
    "TIOR Gates",
    "PCS",
    {
      dimensions: "900×1800 мм",
      format: "Калитка",
      frostResistance: "F150",
      weightKg: 32,
    },
    [
      v("VK-JL-GR", "RAL 7024 Графит", "#383E42", "Матовый", 340, GATE_IMG),
      v("VK-JL-CH", "RAL 8017 Шоколад", "#3F2E1F", "Матовый", 340, GATE_IMG),
      v("VK-JL-TD", "Принтек Темный дуб", "#4A3A28", "Декор", 375, GATE_IMG),
    ]
  ),
  p(
    "prod-038",
    "komplekt-vorota-i-kalitka",
    "vorota-i-kalitki",
    "komplekty/vorota-kalitka",
    "Комплект ворот и калитки",
    "TIOR Gates",
    "PCS",
    {
      dimensions: "4000×2000 + 900×1800 мм",
      format: "Комплект",
      frostResistance: "F150",
      weightKg: 190,
    },
    [
      v("KV-GK-GR", "RAL 7024 Графит", "#383E42", "Матовый", 1680, GATE_IMG),
      v("KV-GK-CH", "RAL 8017 Шоколад", "#3F2E1F", "Матовый", 1680, GATE_IMG, false, 14),
    ]
  ),

  // ---------- avtomatika ----------
  p(
    "prod-039",
    "privod-otkatnyh-vorot-800kg",
    "avtomatika",
    "privody/otkatnye",
    "Привод откатных ворот до 800 кг",
    "TIOR Drive",
    "PCS",
    {
      dimensions: "600×400×300 мм",
      format: "Привод",
      weightKg: 14.5,
    },
    [
      v("PR-OT-8K", "Стандарт", "#2B2B30", "Металл", 685, AUTO_IMG),
      v("PR-OT-8K-P", "Премиум с ИК-передатчиком", "#3A3D42", "Металл", 790, AUTO_IMG, false, 10),
    ]
  ),
  p(
    "prod-040",
    "privod-raspashnyh-vorot",
    "avtomatika",
    "privody/raspashnye",
    "Привод распашных ворот 2× створки",
    "TIOR Drive",
    "PCS",
    {
      dimensions: "комплект 2 шт.",
      format: "Привод",
      weightKg: 18,
    },
    [
      v("PR-RS-2S", "Стандарт", "#2B2B30", "Металл", 920, AUTO_IMG),
      v("PR-RS-2S-P", "Премиум", "#3A3D42", "Металл", 1040, AUTO_IMG_2, false, 10),
    ]
  ),
  p(
    "prod-041",
    "videodomofon-ip-ulichnyy",
    "avtomatika",
    "videodomofony/smartfon",
    "IP-видеодомофон уличный",
    "TIOR Intercom",
    "PCS",
    {
      dimensions: "160×90×35 мм",
      format: "Домофон",
      weightKg: 0.6,
    },
    [
      v("VD-IP-WH", "Белый", "#E8E8E8", "Пластик", 245, AUTO_IMG_2),
      v("VD-IP-GR", "Графит", "#383E42", "Пластик", 245, AUTO_IMG),
      v("VD-IP-SV", "Серый", "#9AA0A6", "Пластик", 245, AUTO_IMG_2, false, 14),
    ]
  ),
  p(
    "prod-042",
    "videodomofon-besprovodnoy",
    "avtomatika",
    "videodomofony/besprovodnoy",
    "Видеодомофон беспроводной",
    "TIOR Intercom",
    "PCS",
    {
      dimensions: "120×60×30 мм",
      format: "Домофон",
      weightKg: 0.4,
    },
    [
      v("VD-BP-WH", "Белый", "#E8E8E8", "Пластик", 320, AUTO_IMG_2),
      v("VD-BP-GR", "Графит", "#383E42", "Пластик", 320, AUTO_IMG),
    ]
  ),

  // ---------- komplektuyushchie (additional) ----------
  p(
    "prod-043",
    "kolpak-na-stolb-380",
    "komplektuyushchie",
    "kryshki/standart",
    "Колпак на столб 380×380",
    "TIOR Caps",
    "PCS",
    {
      dimensions: "380×380×90 мм",
      format: "Колпак 380",
      frostResistance: "F150",
      weightKg: 8.4,
    },
    [
      v("KP-380-GR", "RAL 7024 Графит", "#383E42", "Матовый велюр", 8.9, ACC_IMG),
      v("KP-380-CH", "RAL 8017 Шоколад", "#3F2E1F", "Матовый", 8.9, ACC_IMG),
      v("KP-380-BK", "RAL 9005 Черный", "#1A1A1A", "Матовый", 9.4, ACC_IMG, false, 12),
    ],
    undefined,
    48
  ),
  p(
    "prod-044",
    "parapet-s-segmentom",
    "komplektuyushchie",
    "kryshki/parapet",
    "Парапет заборный 1,5 м",
    "TIOR Caps",
    "PCS",
    {
      dimensions: "1500×60×50 мм",
      format: "Парапет 1,5 м",
      frostResistance: "F150",
      weightKg: 3.1,
    },
    [
      v("PR-15-GR", "RAL 7024 Графит", "#383E42", "Матовый", 9.8, ACC_IMG),
      v("PR-15-SN", "RAL 9006 Серый", "#A5A9AD", "Матовый", 9.8, ACC_IMG),
    ],
    undefined,
    32
  ),
  p(
    "prod-045",
    "truba-profilnaya-40x20",
    "komplektuyushchie",
    "krepezh",
    "Труба профильная 40×20×2",
    "TIOR Steel",
    "PCS",
    {
      dimensions: "40×20×2 мм, 6 м",
      format: "Труба",
      weightKg: 6.2,
    },
    [
      v("TP-40-OC", "Оцинкованная", "#B8BEC4", "Гладкий", 18.5, ACC_IMG_2),
      v("TP-40-GR", "RAL 7024 Графит", "#383E42", "Матовый", 21, ACC_IMG),
    ]
  ),
  p(
    "prod-046",
    "samorezy-krovelnye-ral",
    "komplektuyushchie",
    "krepezh/samorezy",
    "Саморезы кровельные RAL 250 шт.",
    "TIOR Steel",
    "PCS",
    {
      dimensions: "4,8×35 мм",
      format: "Саморезы",
      weightKg: 1.1,
    },
    [
      v("SM-RL-GR", "RAL 7024 Графит", "#383E42", "Полимер", 4.6, ACC_IMG_2),
      v("SM-RL-CH", "RAL 8017 Шоколад", "#3F2E1F", "Полимер", 4.6, ACC_IMG_2),
      v("SM-RL-WH", "RAL 9006 Белый", "#A5A9AD", "Полимер", 4.6, ACC_IMG_2),
      v("SM-RL-TD", "Принтек Темный дуб", "#4A3A28", "Полимер", 5.2, ACC_IMG_2),
    ]
  ),
  p(
    "prod-047",
    "gidrofobizator-antivysol-5l",
    "komplektuyushchie",
    "antivysol/gidrofobizator",
    "Гидрофобизатор Антивысол 5 л",
    "TIOR Chem",
    "PCS",
    {
      dimensions: "5 л",
      format: "Состав",
      weightKg: 5.4,
    },
    [
      v("GV-5L-ST", "Стандарт", "#C8D4DC", "Жидкость", 24.9, ACC_IMG_2),
      v("GV-5L-PR", "Профессионал", "#A8C4D4", "Жидкость", 34.5, ACC_IMG, false, 7),
    ]
  ),
  p(
    "prod-048",
    "antivysol-kirpichnyy",
    "komplektuyushchie",
    "antivysol/kirpich",
    "Антивысол кирпичный 10 л",
    "TIOR Chem",
    "PCS",
    {
      dimensions: "10 л",
      format: "Состав",
      weightKg: 10.8,
    },
    [
      v("AV-KR-10", "Для кирпича и камня", "#D8CFC0", "Жидкость", 42, ACC_IMG_2),
      v("AV-KR-10-P", "Для клинкера", "#B8C4D4", "Жидкость", 46, ACC_IMG, false, 7),
    ]
  ),
];
