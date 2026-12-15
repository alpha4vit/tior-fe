export interface CollectionLink {
  label: string;
  href: string;
}

export interface CatalogSection {
  title: string;
  href: string;
  collections: CollectionLink[];
}

export interface CatalogCategory {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  href: string;
  sections: CatalogSection[];
}

export const CATALOG_TREE: CatalogCategory[] = [
  {
    slug: "zabory",
    title: "Заборы и ограждения",
    shortTitle: "Заборы",
    description:
      "Современные металлические и комбинированные ограждения под ключ.",
    href: "/catalog/zabory",
    sections: [
      {
        title: "РАНЧО",
        href: "/catalog/zabory/rancho",
        collections: [
          { label: "Ранчо с деревянным штакетником", href: "/catalog/zabory/rancho/standart" },
          { label: "Ранчо с профлистом", href: "/catalog/zabory/rancho/proflist" },
          { label: "Ранчо с кирпичными столбами", href: "/catalog/zabory/rancho/kirpichnye-stolby" },
          { label: "Ранчо с коваными вставками", href: "/catalog/zabory/rancho/kovka" },
          { label: "Ранчо под ключ", href: "/catalog/zabory/rancho/pod-klyuch" },
        ],
      },
      {
        title: "ЗАБОР-ЖАЛЮЗИ",
        href: "/catalog/zabory/zhalyuzi",
        collections: [
          { label: "Жалюзи RAL 8004", href: "/catalog/zabory/zhalyuzi/ral-8004" },
          { label: "Жалюзи RAL 6005", href: "/catalog/zabory/zhalyuzi/ral-6005" },
          { label: "Жалюзи с 3D-панелями", href: "/catalog/zabory/zhalyuzi/3d-paneli" },
          { label: "Жалюзи горизонтальные", href: "/catalog/zabory/zhalyuzi/gorizontalnye" },
        ],
      },
      {
        title: "ШТАКЕТНИК",
        href: "/catalog/zabory/evro-shtaketnik",
        collections: [
          { label: "Евроштакетник классика", href: "/catalog/zabory/shtaketnik/klassika" },
          { label: "Евроштакетник с фигурным верхом", href: "/catalog/zabory/shtaketnik/figurny" },
          { label: "Штакетник с RAL-покрытием", href: "/catalog/zabory/shtaketnik/ral" },
          { label: "Штакетник для крыльца", href: "/catalog/zabory/shtaketnik/krylco" },
        ],
      },
      {
        title: "ШТАКЕТНИК",
        href: "/catalog/zabory/shtaketnik",
        collections: [
          { label: "Европланка", href: "/catalog/zabory/shtaketnik/evroplanka" },
          { label: "М-трапеция", href: "/catalog/zabory/shtaketnik/m-trapetsiya" },
          { label: "К-трапеция", href: "/catalog/zabory/shtaketnik/k-trapetsiya" },
          { label: "PrintDesign под дерево", href: "/catalog/zabory/shtaketnik/print-design" },
        ],
      },
      {
        title: "3D / 2D-ЕВРОЗАБОР",
        href: "/catalog/zabory/3d-setka",
        collections: [
          { label: "3D-панель 4 мм", href: "/catalog/zabory/3d-setka/panel-4mm" },
          { label: "3D-панель 5 мм", href: "/catalog/zabory/3d-setka/panel-5mm" },
          { label: "2D-панель 6/5/6", href: "/catalog/zabory/3d-setka/panel-2d" },
        ],
      },
      {
        title: "НА КИРПИЧНЫХ И БЛОЧНЫХ СТОЛБАХ",
        href: "/catalog/zabory/kombinirovannye",
        collections: [
          { label: "С ленточным фундаментом", href: "/catalog/zabory/kombinirovannye/lentochnyj-fundament" },
          { label: "Столбы T-блок / ROCK", href: "/catalog/zabory/kombinirovannye/t-blok-rock" },
          { label: "С парапетами", href: "/catalog/zabory/kombinirovannye/parapety" },
        ],
      },
      {
        title: "GLASSsteel",
        href: "/catalog/zabory/glasssteel",
        collections: [
          { label: "Glasssteel полностью прозрачный", href: "/catalog/zabory/glasssteel/prozrachny" },
          { label: "Glasssteel с ламелями", href: "/catalog/zabory/glasssteel/lameli" },
          { label: "Glasssteel с профлистом", href: "/catalog/zabory/glasssteel/proflist" },
        ],
      },
      {
        title: "METAlita",
        href: "/catalog/zabory/metalita",
        collections: [
          { label: "Metalita с деревянными вставками", href: "/catalog/zabory/metalita/derevo" },
          { label: "Metalita с профлистом", href: "/catalog/zabory/metalita/proflist" },
          { label: "Metalita комбинированный", href: "/catalog/zabory/metalita/kombo" },
        ],
      },
      {
        title: "KETER",
        href: "/catalog/zabory/keter",
        collections: [
          { label: "Keter классика", href: "/catalog/zabory/keter/klassika" },
          { label: "Keter с коваными вставками", href: "/catalog/zabory/keter/kovka" },
        ],
      },
    ],
  },
  {
    slug: "kirpich-i-bloki",
    title: "Кирпич и блоки для забора",
    shortTitle: "Кирпич и блоки",
    description:
      "Облицовочный и клинкерный кирпич, гиперпрессованные блоки, LOFT и Т-кирпич, плитка.",
    href: "/catalog/kirpich-i-bloki",
    sections: [
      {
        title: "Блоки для забора",
        href: "/catalog/kirpich-i-bloki/bloki",
        collections: [
          { label: "Блок перегородочный", href: "/catalog/kirpich-i-bloki/bloki/peregorodka" },
          { label: "Блок для столбов", href: "/catalog/kirpich-i-bloki/bloki/stolby" },
          { label: "Блок с замковым соединением", href: "/catalog/kirpich-i-bloki/bloki/zamok" },
          { label: "Блок облицовочный", href: "/catalog/kirpich-i-bloki/bloki/oblitsovka" },
          { label: "Блок тактильный", href: "/catalog/kirpich-i-bloki/bloki/taktilny" },
        ],
      },
      {
        title: "Кирпич",
        href: "/catalog/kirpich-i-bloki/kirpich",
        collections: [
          { label: "Кирпич гиперпрессованный", href: "/catalog/kirpich-i-bloki/kirpich/gipress" },
          { label: "LOFT-кирпич", href: "/catalog/kirpich-i-bloki/kirpich/loft" },
          { label: "Клинкерный кирпич", href: "/catalog/kirpich-i-bloki/kirpich/klinker" },
          { label: "Керамический кирпич", href: "/catalog/kirpich-i-bloki/kirpich/keramika" },
          { label: "Т-кирпич / Lego-блок", href: "/catalog/kirpich-i-bloki/kirpich/t-brick" },
          { label: "Кирпич ручной формовки", href: "/catalog/kirpich-i-bloki/kirpich/ruchnaya-formovka" },
          { label: "Силикатный кирпич", href: "/catalog/kirpich-i-bloki/kirpich/silikatny" },
        ],
      },
      {
        title: "Облицовочная плитка",
        href: "/catalog/kirpich-i-bloki/plitka",
        collections: [
          { label: "Клинкерная плитка", href: "/catalog/kirpich-i-bloki/plitka/klinker" },
          { label: "Керамическая плитка", href: "/catalog/kirpich-i-bloki/plitka/keramika" },
          { label: "Камень искусственный", href: "/catalog/kirpich-i-bloki/plitka/kamen" },
          { label: "Плитка под кирпич", href: "/catalog/kirpich-i-bloki/plitka/pod-kirpich" },
        ],
      },
    ],
  },
  {
    slug: "proflist-i-setka",
    title: "Профлист и 3D-сетка",
    shortTitle: "Профлист и сетка",
    description:
      "Профнастил, профлист под штакетник, металломодульные заборы и 3D(2D)-евросетка.",
    href: "/catalog/proflist-i-setka",
    sections: [
      {
        title: "Профлист",
        href: "/catalog/proflist-i-setka/proflist",
        collections: [
          { label: "Профнастил С8", href: "/catalog/proflist-i-setka/proflist/c8" },
          { label: "Профнастил С21", href: "/catalog/proflist-i-setka/proflist/c21" },
          { label: "Профнастил НС35", href: "/catalog/proflist-i-setka/proflist/ns35" },
          { label: "Профнастил НС44", href: "/catalog/proflist-i-setka/proflist/ns44" },
          { label: "Профлист для забора", href: "/catalog/proflist-i-setka/proflist/dlya-zabora" },
        ],
      },
      {
        title: "Профлист под штакетник",
        href: "/catalog/proflist-i-setka/pod-shtaketnik",
        collections: [
          { label: "Под штакетник оцинкованный", href: "/catalog/proflist-i-setka/pod-shtaketnik/ocink" },
          { label: "Под штакетник RAL", href: "/catalog/proflist-i-setka/pod-shtaketnik/ral" },
          { label: "Под штакетник с шумопоглощением", href: "/catalog/proflist-i-setka/pod-shtaketnik/shumo" },
        ],
      },
      {
        title: "Металломодульный забор",
        href: "/catalog/proflist-i-setka/modulny",
        collections: [
          { label: "Модульный забор классика", href: "/catalog/proflist-i-setka/modulny/klassika" },
          { label: "Модульный забор с шумопоглощением", href: "/catalog/proflist-i-setka/modulny/shumo" },
          { label: "Модульный забор с ламелями", href: "/catalog/proflist-i-setka/modulny/lameli" },
          { label: "Модульный забор с 3D-панелью", href: "/catalog/proflist-i-setka/modulny/3d" },
        ],
      },
      {
        title: "3D(2D)-евросетка",
        href: "/catalog/proflist-i-setka/setka",
        collections: [
          { label: "Сетка 3D 55×55", href: "/catalog/proflist-i-setka/setka/3d-55" },
          { label: "Сетка 2D", href: "/catalog/proflist-i-setka/setka/2d" },
          { label: "Панель 3D с полимерным покрытием", href: "/catalog/proflist-i-setka/setka/panel-3d" },
          { label: "Сетка оградительная", href: "/catalog/proflist-i-setka/setka/ograditelnaya" },
        ],
      },
    ],
  },
  {
    slug: "vorota-i-kalitki",
    title: "Ворота и калитки",
    shortTitle: "Ворота и калитки",
    description:
      "Откатные, распашные и секционные ворота, рольворота и комплекты.",
    href: "/catalog/vorota-i-kalitki",
    sections: [
      {
        title: "Откатные ворота",
        href: "/catalog/vorota-i-kalitki/otkatnye",
        collections: [
          { label: "Откатные с рельсом", href: "/catalog/vorota-i-kalitki/otkatnye/s-relsom" },
          { label: "Откатные консольные", href: "/catalog/vorota-i-kalitki/otkatnye/konsolnye" },
          { label: "Откатные с интегрированным приводом", href: "/catalog/vorota-i-kalitki/otkatnye/s-privodom" },
          { label: "Откатные с калиткой", href: "/catalog/vorota-i-kalitki/otkatnye/s-kalitkoy" },
        ],
      },
      {
        title: "Распашные ворота",
        href: "/catalog/vorota-i-kalitki/raspashnye",
        collections: [
          { label: "Распашные двухстворчатые", href: "/catalog/vorota-i-kalitki/raspashnye/dvuhstvorchatye" },
          { label: "Распашные с калиткой", href: "/catalog/vorota-i-kalitki/raspashnye/s-kalitkoy" },
          { label: "Распашные с автоматикой", href: "/catalog/vorota-i-kalitki/raspashnye/s-avtomatikoy" },
          { label: "Распашные кованые", href: "/catalog/vorota-i-kalitki/raspashnye/kovanye" },
        ],
      },
      {
        title: "Секционные ворота",
        href: "/catalog/vorota-i-kalitki/sektsionnye",
        collections: [
          { label: "Секционные ворота", href: "/catalog/vorota-i-kalitki/sektsionnye/standart" },
          { label: "Секционные с окнами", href: "/catalog/vorota-i-kalitki/sektsionnye/s-oknami" },
          { label: "Секционные с тыльной стороной", href: "/catalog/vorota-i-kalitki/sektsionnye/tylnaya" },
        ],
      },
      {
        title: "Рольворота",
        href: "/catalog/vorota-i-kalitki/rolvorota",
        collections: [
          { label: "Рольставни для проёма", href: "/catalog/vorota-i-kalitki/rolvorota/proem" },
          { label: "Рольставни для гаража", href: "/catalog/vorota-i-kalitki/rolvorota/garage" },
          { label: "Рольставни с перфорацией", href: "/catalog/vorota-i-kalitki/rolvorota/perforatsiya" },
        ],
      },
      {
        title: "Комплекты",
        href: "/catalog/vorota-i-kalitki/komplekty",
        collections: [
          { label: "Комплект ворот и калитки", href: "/catalog/vorota-i-kalitki/komplekty/vorota-kalitka" },
          { label: "Комплект приводов", href: "/catalog/vorota-i-kalitki/komplekty/privody" },
          { label: "Комплект фурнитуры", href: "/catalog/vorota-i-kalitki/komplekty/furnitura" },
        ],
      },
    ],
  },
  {
    slug: "avtomatika",
    title: "Автоматика и видеодомофония",
    shortTitle: "Автоматика и домофония",
    description: "Приводы для ворот и видеодомофоны для контроля доступа.",
    href: "/catalog/avtomatika",
    sections: [
      {
        title: "Приводы для ворот",
        href: "/catalog/avtomatika/privody",
        collections: [
          { label: "Привод для откатных ворот", href: "/catalog/avtomatika/privody/otkatnye" },
          { label: "Привод для распашных ворот", href: "/catalog/avtomatika/privody/raspashnye" },
          { label: "Привод для секционных ворот", href: "/catalog/avtomatika/privody/sektsionnye" },
          { label: "Привод для рольворот", href: "/catalog/avtomatika/privody/rolvorota" },
        ],
      },
      {
        title: "Видеодомофоны",
        href: "/catalog/avtomatika/videodomofony",
        collections: [
          { label: "Видеодомофон с вызовом на смартфон", href: "/catalog/avtomatika/videodomofony/smartfon" },
          { label: "Видеодомофон проводной", href: "/catalog/avtomatika/videodomofony/provodnoy" },
          { label: "Видеодомофон беспроводной", href: "/catalog/avtomatika/videodomofony/besprovodnoy" },
          { label: "Домофон с распознаванием лиц", href: "/catalog/avtomatika/videodomofony/raspoznavanie" },
        ],
      },
    ],
  },
  {
    slug: "komplektuyushchie",
    title: "Комплектующие, фундамент и монтаж",
    shortTitle: "Комплектующие",
    description:
      "Фундаменты, столбы, крышки, антивысол, крепеж и монтаж под ключ.",
    href: "/catalog/komplektuyushchie",
    sections: [
      {
        title: "Фундаменты",
        href: "/catalog/komplektuyushchie/fundamenty",
        collections: [
          { label: "Ленточный фундамент", href: "/catalog/komplektuyushchie/fundamenty/lentochny" },
          { label: "Столбчатый фундамент", href: "/catalog/komplektuyushchie/fundamenty/stolbchaty" },
          { label: "Бетонные блоки", href: "/catalog/komplektuyushchie/fundamenty/bloki" },
          { label: "Сваи винтовые", href: "/catalog/komplektuyushchie/fundamenty/svai" },
        ],
      },
      {
        title: "Столбы",
        href: "/catalog/komplektuyushchie/stolby",
        collections: [
          { label: "Столб металлический с заглушкой", href: "/catalog/komplektuyushchie/stolby/metall" },
          { label: "Столб с бетонированием", href: "/catalog/komplektuyushchie/stolby/beton" },
          { label: "Столб кирпичный", href: "/catalog/komplektuyushchie/stolby/kirpich" },
          { label: "Колонна каменная", href: "/catalog/komplektuyushchie/stolby/kolonna" },
        ],
      },
      {
        title: "Крышки и колпаки",
        href: "/catalog/komplektuyushchie/kryshki",
        collections: [
          { label: "Крышка на столб", href: "/catalog/komplektuyushchie/kryshki/standart" },
          { label: "Колпак с подсветкой", href: "/catalog/komplektuyushchie/kryshki/podsvetka" },
          { label: "Парапет", href: "/catalog/komplektuyushchie/kryshki/parapet" },
        ],
      },
      {
        title: "Антивысол и защитные составы",
        href: "/catalog/komplektuyushchie/antivysol",
        collections: [
          { label: "Антивысол кирпичный", href: "/catalog/komplektuyushchie/antivysol/kirpich" },
          { label: "Гидрофобизатор", href: "/catalog/komplektuyushchie/antivysol/gidrofobizator" },
          { label: "Грунтовка глубокого проникновения", href: "/catalog/komplektuyushchie/antivysol/gruntovka" },
        ],
      },
      {
        title: "Крепеж и фурнитура",
        href: "/catalog/komplektuyushchie/krepezh",
        collections: [
          { label: "Саморезы RAL", href: "/catalog/komplektuyushchie/krepezh/samorezy" },
          { label: "Петли и навесы", href: "/catalog/komplektuyushchie/krepezh/petli" },
          { label: "Замки и защелки", href: "/catalog/komplektuyushchie/krepezh/zamki" },
          { label: "Доводчики", href: "/catalog/komplektuyushchie/krepezh/dovodchiki" },
        ],
      },
      {
        title: "Монтаж",
        href: "/catalog/komplektuyushchie/montazh",
        collections: [
          { label: "Монтаж забора под ключ", href: "/catalog/komplektuyushchie/montazh/zabor" },
          { label: "Монтаж ворот с автоматикой", href: "/catalog/komplektuyushchie/montazh/vorota" },
        ],
      },
    ],
  },
];

export function countCollections(category: CatalogCategory): number {
  return category.sections.reduce(
    (sum, s) => sum + s.collections.length,
    0
  );
}

export function allCollections(category: CatalogCategory): CollectionLink[] {
  return category.sections.flatMap((s) => s.collections);
}

export const ZABORY_CATEGORY = CATALOG_TREE[0];
export const ZABORY_COLLECTION_COUNT = countCollections(ZABORY_CATEGORY);
