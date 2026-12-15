/**
 * Engineering profiles for the Gates & Entrances showcase
 * (/catalog/vorota-i-kalitki). Slugs match the catalog-tree section slugs
 * so cards deep-link into real subcategory routes.
 */

export interface GateSystem {
  /** Section slug under /catalog/vorota-i-kalitki/ */
  slug: string;
  /** Short index label, e.g. "01" */
  index: string;
  title: string;
  /** Short engineering tag shown as a mono chip */
  tag: string;
  image: string;
  /** Three mono spec cells rendered as "LABEL: VALUE" */
  specs: [string, string][];
  /** Concise engineering summary (advantages + mounting conditions) */
  summary: string;
  /** Copper pill tag for flagship hero cards */
  pillTag?: string;
  /** Filling / infill options shown as badges */
  fillings: string[];
  /** Two compact mono specs for medium bento cards: [label, value] */
  compactSpecs?: [string, string][];
  /** Preselection hints for the quote drawer */
  defaultFilling: string;
  defaultControl: string;
  /** Kinematics diagram variant key for GateKinematicsSvg */
  kinematics: "otkatnye" | "raspashnye" | "sektsionnye" | "rolvorota" | "komplekty";
}

export const GATE_SYSTEMS: GateSystem[] = [
  {
    slug: "otkatnye",
    index: "01",
    title: "Откатные ворота",
    tag: "Консольная система",
    pillTag: "ХИТ ДЛЯ ЧАСТНОГО ДОМА",
    image: "/images/bento-gates/sliding.jpeg",
    kinematics: "otkatnye",
    specs: [
      ["Ширина проёма", "до 6–9 м"],
      ["Высота", "до 3,2 м"],
      ["Заполнение", "Сэндвич / Жалюзи"],
      ["Управление", "Автоматика / Ручное"],
    ],
    summary:
      "Самонесущая консольная конструкция без рельса в проёме — не заносит снег и грязь, проезд беспрепятственный. Полотно с противовесом уходит вдоль линии забора, поэтому важно свободное место отката с одной стороны.",
    fillings: ["Сэндвич-панель", "Жалюзи", "Ранчо", "Профлист"],
    defaultFilling: "Сэндвич-панель",
    defaultControl: "С электроприводом",
  },
  {
    slug: "raspashnye",
    index: "02",
    title: "Распашные ворота",
    tag: "Классика",
    image: "/images/bento-gates/swing2.jpeg",
    kinematics: "raspashnye",
    specs: [
      ["Ширина проёма", "до 4 м"],
      ["Высота", "до 2,5 м"],
      ["Заполнение", "Сэндвич / Профлист"],
    ],
    summary:
      "Надёжная двухстворчатая схема со скрытыми петлями на подшипниках — минимальное обслуживание, плавный ход даже при ветровых нагрузках. Требует свободного места для распахивания створок на 90–120°.",
    compactSpecs: [
      ["Проём", "до 4 м"],
      ["Особенность", "Петли на подшипниках"],
    ],
    fillings: ["Сэндвич-панель", "Жалюзи", "Евроштакетник", "Профлист"],
    defaultFilling: "Сэндвич-панель",
    defaultControl: "Ручное открытие",
  },
  {
    slug: "sektsionnye",
    index: "04",
    title: "Секционные ворота",
    tag: "Тёплая серия",
    pillTag: "ДЛЯ ГАРАЖА",
    image: "/images/bento-gates/sectional.jpeg",
    kinematics: "sektsionnye",
    specs: [
      ["Ширина проёма", "до 6 м"],
      ["Высота", "до 3 м"],
      ["Заполнение", "Сэндвич 40–45 мм"],
      ["Управление", "Автоматика / Ручное"],
    ],
    summary:
      "Энергоэффективные ворота для гаражей и промышленных зданий: сэндвич-панели 40–45 мм, защита от защемления пальцев, герметичные уплотнители, торсионные пружины. Полотно уходит вверх под потолок — не требует места перед проёмом.",
    fillings: ["Сэндвич-панель"],
    defaultFilling: "Сэндвич-панель",
    defaultControl: "С электроприводом",
  },
  {
    slug: "rolvorota",
    index: "05",
    title: "Рольворота",
    tag: "Компактный проём",
    image: "/images/bento-gates/roller.jpeg",
    kinematics: "rolvorota",
    specs: [
      ["Ширина проёма", "до 6 м"],
      ["Высота", "до 3 м"],
      ["Заполнение", "Профиль AG/77"],
    ],
    summary:
      "Роллетные ворота из алюминиевых профилей с пенным наполнением — устанавливаются при низких перемычках и плотной городской застройке, где не хватает места над проёмом. Полотно наматывается в защитный короб.",
    compactSpecs: [
      ["Проём", "до 6 м"],
      ["Особенность", "Короб над проёмом"],
    ],
    fillings: ["Профиль AG/77", "Перфорированный профиль"],
    defaultFilling: "Профлист / Свой материал",
    defaultControl: "С электроприводом",
  },
  {
    slug: "komplekty",
    index: "06",
    title: "Комплекты и калитки",
    tag: "Фурнитура и калитка",
    image: "/images/bento-gates/door.jpeg",
    kinematics: "komplekty",
    specs: [
      ["Ширина проёма", "по проекту"],
      ["Высота", "по проекту"],
      ["Заполнение", "Фурнитура + калитка"],
    ],
    summary:
      "Встроенные и отдельно стоящие калитки в едином стиле с воротами, консольные комплекты фурнитуры (направляющая шина, роликовые опоры, уловители) и готовые наборы для самостоятельной сборки.",
    fillings: ["Фурнитура", "Калитка", "Сэндвич-панель"],
    defaultFilling: "Сэндвич-панель",
    defaultControl: "Ручное открытие",
  },
];
