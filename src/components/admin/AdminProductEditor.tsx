"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type {
  AdminCategory,
  AdminProduct,
  AdminProductInput,
  AdminVariantInput,
  BaseUnit,
} from "@/lib/admin/types";
import { getAdminSubcategoryLabel } from "@/lib/admin/taxonomy";
import { AdminImage } from "./AdminImage";
import { Field, inputClass, labelClass, textareaClass } from "./AdminUi";

const EASE = [0.22, 1, 0.36, 1] as const;

const SWATCH_PRESETS = [
  { label: "Стандарт", hex: "#8A8A8E" },
  { label: "Серый", hex: "#9CA3AF" },
  { label: "Графит", hex: "#3C3C3C" },
  { label: "Красный", hex: "#B91C1C" },
  { label: "Терракот", hex: "#C2410C" },
  { label: "Шоколад", hex: "#4A2C1A" },
  { label: "Бежевый", hex: "#D9C7A7" },
  { label: "Жёлтый", hex: "#EAB308" },
  { label: "Оливковый", hex: "#65A30D" },
  { label: "Белый", hex: "#F5F5F4" },
  { label: "Чёрный", hex: "#111827" },
];

interface AttributeDraft {
  key: string;
  name: string;
  value: string;
}

interface VariantDraft {
  id?: string;
  sku: string;
  colorName: string;
  swatchHex: string;
  surfaceFinish: string;
  priceByn: string;
  inStock: boolean;
  leadTimeDays: string;
  onRequest: boolean;
  sizeLabel: string;
  dimensions: string;
  format: string;
  strengthGrade: string;
  frostResistance: string;
  waterAbsorption: string;
  hollowness: string;
  weightKg: string;
  consumptionPerM2: string;
  itemsPerPallet: string;
  imageMode: "keep" | "none" | "file";
  imageFile?: string;
  previewUrl?: string;
  hasImage: boolean;
  darkenBg: boolean;
  overridesOpen: boolean;
}

interface ProductDraft {
  title: string;
  slug: string;
  categorySlug: string;
  subcategorySlug: string;
  brand: string;
  baseUnit: BaseUnit;
  shortDescription: string;
  dimensions: string;
  format: string;
  strengthGrade: string;
  frostResistance: string;
  waterAbsorption: string;
  hollowness: string;
  weightKg: string;
  consumptionPerM2: string;
  itemsPerPallet: string;
  attributes: AttributeDraft[];
  variants: VariantDraft[];
}

function createKey(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 9)}`;
}

function emptyVariant(): VariantDraft {
  return {
    sku: "",
    colorName: "Стандарт",
    swatchHex: "#8A8A8E",
    surfaceFinish: "Полимерное",
    priceByn: "0",
    inStock: true,
    leadTimeDays: "",
    onRequest: false,
    sizeLabel: "",
    dimensions: "",
    format: "",
    strengthGrade: "",
    frostResistance: "",
    waterAbsorption: "",
    hollowness: "",
    weightKg: "",
    consumptionPerM2: "",
    itemsPerPallet: "",
    imageMode: "none",
    previewUrl: "",
    hasImage: false,
    darkenBg: true,
    overridesOpen: false,
  };
}

function fromProduct(
  product: AdminProduct | null,
  categories: AdminCategory[]
): ProductDraft {
  if (!product) {
    const preferred =
      categories.find((c) => c.slug === "proflist-i-setka") ?? categories[0];
    return {
      title: "",
      slug: "",
      categorySlug: preferred?.slug ?? "",
      subcategorySlug: preferred?.subcategories[0]?.slug ?? "",
      brand: "TIOR",
      baseUnit: "PCS",
      shortDescription: "",
      dimensions: "—",
      format: "",
      strengthGrade: "",
      frostResistance: "",
      waterAbsorption: "",
      hollowness: "",
      weightKg: "0",
      consumptionPerM2: "",
      itemsPerPallet: "",
      attributes: [],
      variants: [emptyVariant()],
    };
  }

  return {
    title: product.title,
    slug: product.slug,
    categorySlug: product.categorySlug,
    subcategorySlug: product.subcategorySlug,
    brand: product.brand,
    baseUnit: product.baseUnit,
    shortDescription: product.shortDescription ?? "",
    dimensions: product.dimensions,
    format: product.format ?? "",
    strengthGrade: product.strengthGrade ?? "",
    frostResistance: product.frostResistance ?? "",
    waterAbsorption: product.waterAbsorption ?? "",
    hollowness: product.hollowness ?? "",
    weightKg: String(product.weightKg ?? ""),
    consumptionPerM2:
      product.consumptionPerM2 != null ? String(product.consumptionPerM2) : "",
    itemsPerPallet:
      product.itemsPerPallet != null ? String(product.itemsPerPallet) : "",
    attributes: product.attributes.map((a) => ({
      key: createKey("attr"),
      name: a.name,
      value: a.value ?? "",
    })),
    variants: product.variants.map((v) => {
      const hasOverrides =
        v.dimensions != null ||
        v.format != null ||
        v.strengthGrade != null ||
        v.frostResistance != null ||
        v.waterAbsorption != null ||
        v.hollowness != null ||
        v.weightKg != null ||
        v.consumptionPerM2 != null ||
        v.itemsPerPallet != null;
      return {
        id: v.id,
        sku: v.sku,
        colorName: v.colorName,
        swatchHex: v.swatchHex,
        surfaceFinish: v.surfaceFinish,
        priceByn: String(v.priceByn),
        inStock: v.inStock,
        leadTimeDays: v.leadTimeDays != null ? String(v.leadTimeDays) : "",
        onRequest: v.onRequest,
        sizeLabel: v.sizeLabel ?? "",
        dimensions: v.dimensions ?? "",
        format: v.format ?? "",
        strengthGrade: v.strengthGrade ?? "",
        frostResistance: v.frostResistance ?? "",
        waterAbsorption: v.waterAbsorption ?? "",
        hollowness: v.hollowness ?? "",
        weightKg: v.weightKg != null ? String(v.weightKg) : "",
        consumptionPerM2:
          v.consumptionPerM2 != null ? String(v.consumptionPerM2) : "",
        itemsPerPallet:
          v.itemsPerPallet != null ? String(v.itemsPerPallet) : "",
        imageMode: v.hasImage ? "keep" : "none",
        previewUrl: v.imageUrl,
        hasImage: v.hasImage,
        darkenBg: true,
        overridesOpen: hasOverrides,
      };
    }),
  };
}

interface Props {
  product: AdminProduct | null;
  categories: AdminCategory[];
  onClose: () => void;
  onSaved: () => void;
}

export function AdminProductEditor({
  product,
  categories,
  onClose,
  onSaved,
}: Props) {
  const [draft, setDraft] = useState<ProductDraft>(() =>
    fromProduct(product, categories)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [customSubcategory, setCustomSubcategory] = useState(false);
  const fileRefs = useRef<(HTMLInputElement | null)[]>([]);

  const setField = <K extends keyof ProductDraft>(k: K, value: ProductDraft[K]) =>
    setDraft((s) => ({ ...s, [k]: value }));

  const setAttribute = (index: number, patch: Partial<AttributeDraft>) =>
    setDraft((s) => ({
      ...s,
      attributes: s.attributes.map((a, i) =>
        i === index ? { ...a, ...patch } : a
      ),
    }));

  const moveAttribute = (index: number, dir: -1 | 1) =>
    setDraft((s) => {
      const arr = [...s.attributes];
      const target = index + dir;
      if (target < 0 || target >= arr.length) return s;
      [arr[index], arr[target]] = [arr[target], arr[index]];
      return { ...s, attributes: arr };
    });

  const removeAttribute = (index: number) =>
    setDraft((s) => ({
      ...s,
      attributes: s.attributes.filter((_, i) => i !== index),
    }));

  const setVariant = (index: number, patch: Partial<VariantDraft>) =>
    setDraft((s) => ({
      ...s,
      variants: s.variants.map((v, i) => (i === index ? { ...v, ...patch } : v)),
    }));

  const addVariant = () =>
    setDraft((s) => ({ ...s, variants: [...s.variants, emptyVariant()] }));

  const moveVariant = (index: number, dir: -1 | 1) =>
    setDraft((s) => {
      const arr = [...s.variants];
      const target = index + dir;
      if (target < 0 || target >= arr.length) return s;
      [arr[index], arr[target]] = [arr[target], arr[index]];
      return { ...s, variants: arr };
    });

  const removeVariant = (index: number) => {
    if (draft.variants.length <= 1) return;
    setDraft((s) => ({
      ...s,
      variants: s.variants.filter((_, i) => i !== index),
    }));
  };

  const handleCategoryChange = (slug: string) => {
    setCustomSubcategory(false);
    const nextCategory = categories.find((c) => c.slug === slug);
    setDraft((s) => {
      const known = nextCategory?.subcategories ?? [];
      const keep = known.some((sub) => sub.slug === s.subcategorySlug);
      return {
        ...s,
        categorySlug: slug,
        subcategorySlug: keep ? s.subcategorySlug : (known[0]?.slug ?? ""),
      };
    });
  };

  const uploadImage = async (index: number, file: File) => {
    setUploadingIdx(index);
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bucket", "product");
    fd.append("folder", draft.categorySlug || "admin");
    fd.append("name", draft.title ? slugName(draft.title) : "product");
    fd.append("darken", String(draft.variants[index]?.darkenBg ?? true));
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    setUploadingIdx(null);
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Не удалось загрузить изображение");
      return;
    }
    const data = (await res.json()) as { path: string };
    setVariant(index, {
      imageMode: "file",
      imageFile: data.path,
      previewUrl: data.path,
      hasImage: true,
    });
  };

  const save = async () => {
    setError("");
    if (!draft.title.trim()) {
      setError("Укажите название товара");
      return;
    }
    if (!draft.categorySlug) {
      setError("Выберите категорию");
      return;
    }
    if (!draft.subcategorySlug.trim()) {
      setError("Укажите подкатегорию");
      return;
    }
    if (draft.variants.length === 0) {
      setError("Нужен хотя бы один вариант");
      return;
    }

    const numberIssues: string[] = [];
    const parseOptional = (raw: string, label: string): number | null => {
      const text = raw.trim().replace(",", ".");
      if (!text) return null;
      const n = Number(text);
      if (!Number.isFinite(n)) {
        numberIssues.push(label);
        return null;
      }
      return n;
    };

    const productConsumption = parseOptional(
      draft.consumptionPerM2,
      "Расход на м² у товара"
    );
    const productPalletsRaw = parseOptional(
      draft.itemsPerPallet,
      "Количество на поддоне у товара"
    );
    const productWeight = parseOptional(draft.weightKg, "Вес товара");

    const variants: AdminVariantInput[] = draft.variants.map((v, i) => {
      const label = `вариант №${i + 1}`;
      const sku = v.sku.trim();
      if (!sku) numberIssues.push(`SKU у ${label}`);
      const price = parseOptional(v.priceByn, `цена у ${label}`) ?? 0;
      const leadTime = parseOptional(v.leadTimeDays, `срок у ${label}`);
      const vWeight = parseOptional(v.weightKg, `вес у ${label}`);
      const vConsumption = parseOptional(
        v.consumptionPerM2,
        `расход на м² у ${label}`
      );
      const vPallets = parseOptional(
        v.itemsPerPallet,
        `количество на поддоне у ${label}`
      );

      const image =
        v.imageMode === "file" && v.imageFile
          ? { mode: "file" as const, file: v.imageFile, darken: v.darkenBg }
          : v.imageMode === "none"
            ? { mode: "none" as const }
            : { mode: "keep" as const };

      return {
        id: v.id,
        sku,
        colorName: v.colorName.trim() || "Стандарт",
        swatchHex: v.swatchHex,
        surfaceFinish: v.surfaceFinish.trim() || "Стандарт",
        priceByn: price,
        inStock: v.inStock,
        leadTimeDays: leadTime === null ? null : Math.trunc(leadTime),
        onRequest: v.onRequest,
        sizeLabel: v.sizeLabel.trim() || null,
        dimensions: v.dimensions.trim() || null,
        format: v.format.trim() || null,
        strengthGrade: v.strengthGrade.trim() || null,
        frostResistance: v.frostResistance.trim() || null,
        waterAbsorption: v.waterAbsorption.trim() || null,
        hollowness: v.hollowness.trim() || null,
        weightKg: vWeight,
        consumptionPerM2: vConsumption,
        itemsPerPallet: vPallets === null ? null : Math.trunc(vPallets),
        image,
      };
    });

    if (numberIssues.length) {
      setError(`Проверьте числа: ${numberIssues.join(", ")}`);
      return;
    }

    const payload: AdminProductInput = {
      title: draft.title.trim(),
      slug: draft.slug.trim() || undefined,
      categorySlug: draft.categorySlug,
      subcategorySlug: draft.subcategorySlug.trim(),
      brand: draft.brand.trim() || "TIOR",
      shortDescription: draft.shortDescription.trim() || null,
      baseUnit: draft.baseUnit,
      consumptionPerM2: productConsumption,
      itemsPerPallet:
        productPalletsRaw === null ? null : Math.trunc(productPalletsRaw),
      dimensions: draft.dimensions.trim() || "—",
      format: draft.format.trim() || null,
      strengthGrade: draft.strengthGrade.trim() || null,
      frostResistance: draft.frostResistance.trim() || null,
      waterAbsorption: draft.waterAbsorption.trim() || null,
      hollowness: draft.hollowness.trim() || null,
      weightKg: productWeight ?? 0,
      attributes: draft.attributes
        .map((a) => ({ name: a.name.trim(), value: a.value.trim() }))
        .filter((a) => a.name.length > 0),
      variants,
    };

    setSaving(true);
    const res = await fetch(
      product ? `/api/admin/products/${product.id}` : "/api/admin/products",
      {
        method: product ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    setSaving(false);
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Не удалось сохранить товар");
      return;
    }
    onSaved();
    onClose();
  };

  const currentCategory = categories.find((c) => c.slug === draft.categorySlug);
  const subcategories = currentCategory?.subcategories ?? [];
  const subcategoryOptions = subcategories.map((sub) => ({
    value: sub.slug,
    label: getAdminSubcategoryLabel(draft.categorySlug, sub.slug),
    count: sub.productCount as number | null,
  }));
  if (
    draft.subcategorySlug &&
    !subcategoryOptions.some((o) => o.value === draft.subcategorySlug)
  ) {
    subcategoryOptions.unshift({
      value: draft.subcategorySlug,
      label: getAdminSubcategoryLabel(
        draft.categorySlug,
        draft.subcategorySlug
      ),
      count: null,
    });
  }

  return (
    <>
      <motion.div
            className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={product ? "Редактирование товара" : "Новый товар"}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.25, ease: EASE }}
            className="fixed inset-y-0 right-0 z-[95] flex h-[100dvh] w-full max-w-4xl flex-col border-l border-white/10 bg-[#141416] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="min-w-0">
                <h2 className="truncate text-base font-bold tracking-tight">
                  {product ? "Редактировать товар" : "Новый товар"}
                </h2>
                <p className="truncate font-mono text-[11px] tabular-nums text-white/40">
                  {product ? product.id : "Карточка каталога"}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/60 transition-spec hover:border-white/25 hover:text-white"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <div className="thin-scrollbar flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
              <section>
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#E07A22]">
                  Основное
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Field label="Название товара" className="sm:col-span-2">
                    <input
                      className={inputClass}
                      value={draft.title}
                      onChange={(e) => setField("title", e.target.value)}
                      placeholder="Например: Металломодульный забор"
                    />
                  </Field>
                  <Field label="Категория">
                    <select
                      className={inputClass}
                      value={draft.categorySlug}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                    >
                      {categories.map((cat) => (
                        <option
                          key={cat.slug}
                          value={cat.slug}
                          className="bg-[#1A1A1D]"
                        >
                          {cat.title} · {cat.slug}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    label="Подкатегория"
                    hint="Тип или подтип товара из справочника"
                  >
                    <select
                      className={inputClass}
                      value={
                        customSubcategory ? "__custom__" : draft.subcategorySlug
                      }
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === "__custom__") {
                          setCustomSubcategory(true);
                          setField("subcategorySlug", "");
                        } else {
                          setCustomSubcategory(false);
                          setField("subcategorySlug", value);
                        }
                      }}
                    >
                      {!customSubcategory &&
                        !subcategoryOptions.some(
                          (o) => o.value === draft.subcategorySlug
                        ) && (
                          <option value="" disabled className="bg-[#1A1A1D]">
                            Выберите подкатегорию
                          </option>
                        )}
                      {subcategoryOptions.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                          className="bg-[#1A1A1D]"
                        >
                          {option.label}
                          {option.count != null ? ` · ${option.count} тов.` : ""}
                        </option>
                      ))}
                      <option value="__custom__" className="bg-[#1A1A1D]">
                        Другой slug…
                      </option>
                    </select>
                    {customSubcategory && (
                      <input
                        className={`${inputClass} mt-2 font-mono`}
                        value={draft.subcategorySlug}
                        onChange={(e) =>
                          setField("subcategorySlug", e.target.value)
                        }
                        placeholder="Например: zhalyuzi/angle-l"
                        aria-label="Свой slug подкатегории"
                        autoFocus
                      />
                    )}
                  </Field>
                  <Field
                    label="Адрес страницы (slug)"
                    hint="Латиница, цифры и дефисы. Это часть ссылки на карточку товара, а не артикул. Если очистить — сгенерируется из названия"
                  >
                    <input
                      className={`${inputClass} font-mono tabular-nums`}
                      value={draft.slug}
                      onChange={(e) => setField("slug", e.target.value)}
                      placeholder="metallomodulnyj-zabor"
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Бренд">
                      <input
                        className={inputClass}
                        value={draft.brand}
                        onChange={(e) => setField("brand", e.target.value)}
                      />
                    </Field>
                    <Field label="Единица">
                      <select
                        className={inputClass}
                        value={draft.baseUnit}
                        onChange={(e) =>
                          setField("baseUnit", e.target.value as BaseUnit)
                        }
                      >
                        <option value="PCS" className="bg-[#1A1A1D]">
                          шт.
                        </option>
                        <option value="M2" className="bg-[#1A1A1D]">
                          м²
                        </option>
                        <option value="MP" className="bg-[#1A1A1D]">
                          м.п.
                        </option>
                      </select>
                    </Field>
                  </div>
                  <Field label="Описание" className="sm:col-span-2">
                    <textarea
                      className={`${textareaClass} min-h-[130px]`}
                      value={draft.shortDescription}
                      onChange={(e) =>
                        setField("shortDescription", e.target.value)
                      }
                      placeholder="Описание и особенности товара для карточки"
                    />
                  </Field>
                </div>
              </section>

              <section className="mt-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#E07A22]">
                      Характеристики · {draft.attributes.length}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-white/40">
                      Название и значение каждой характеристики. Пустое значение
                      выводится как пункт списка.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const key = createKey("attr");
                      setDraft((s) => ({
                        ...s,
                        attributes: [
                          ...s.attributes,
                          { key, name: "", value: "" },
                        ],
                      }));
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-[#E07A22]/50 bg-[#E07A22]/10 px-3 py-1.5 text-xs font-medium text-[#E07A22] transition-spec hover:bg-[#E07A22] hover:text-[#111113]"
                  >
                    <Plus size={13} strokeWidth={1.5} /> Добавить характеристику
                  </button>
                </div>

                {draft.attributes.length === 0 ? (
                  <p className="mt-3 rounded-xl border border-dashed border-white/10 p-4 text-xs text-white/35">
                    Характеристик пока нет. Нажмите «Добавить характеристику».
                  </p>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    {draft.attributes.map((attr, i) => (
                      <div
                        key={attr.key}
                        className="grid gap-2 rounded-xl border border-white/10 bg-[#1A1A1D] p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] sm:items-start"
                      >
                        <input
                          className={inputClass}
                          value={attr.name}
                          onChange={(e) =>
                            setAttribute(i, { name: e.target.value })
                          }
                          placeholder="Название характеристики"
                          aria-label={`Название характеристики ${i + 1}`}
                        />
                        <textarea
                          className={`${textareaClass} min-h-[42px]`}
                          rows={2}
                          value={attr.value}
                          onChange={(e) =>
                            setAttribute(i, { value: e.target.value })
                          }
                          placeholder="Значение"
                          aria-label={`Значение характеристики ${i + 1}`}
                        />
                        <div className="flex items-center gap-1 sm:pt-0.5">
                          <button
                            type="button"
                            onClick={() => moveAttribute(i, -1)}
                            disabled={i === 0}
                            aria-label="Поднять характеристику"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-spec hover:text-white disabled:opacity-30"
                          >
                            <ArrowUp size={13} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveAttribute(i, 1)}
                            disabled={i === draft.attributes.length - 1}
                            aria-label="Опустить характеристику"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-spec hover:text-white disabled:opacity-30"
                          >
                            <ArrowDown size={13} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeAttribute(i)}
                            aria-label="Удалить характеристику"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/30 text-red-400/70 transition-spec hover:bg-red-500/10 hover:text-red-400"
                          >
                            <Trash2 size={13} strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="mt-8">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#E07A22]">
                  Параметры карточки
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Габариты">
                    <input
                      className={`${inputClass} font-mono tabular-nums`}
                      value={draft.dimensions}
                      onChange={(e) => setField("dimensions", e.target.value)}
                      placeholder="2500×2000 мм"
                    />
                  </Field>
                  <Field label="Вес, кг">
                    <input
                      className={`${inputClass} font-mono tabular-nums`}
                      inputMode="decimal"
                      value={draft.weightKg}
                      onChange={(e) => setField("weightKg", e.target.value)}
                      placeholder="36"
                    />
                  </Field>
                  <Field label="Расход на м²">
                    <input
                      className={`${inputClass} font-mono tabular-nums`}
                      inputMode="decimal"
                      value={draft.consumptionPerM2}
                      onChange={(e) =>
                        setField("consumptionPerM2", e.target.value)
                      }
                      placeholder="16"
                    />
                  </Field>
                  <Field label="Количество на поддоне">
                    <input
                      className={`${inputClass} font-mono tabular-nums`}
                      inputMode="numeric"
                      value={draft.itemsPerPallet}
                      onChange={(e) =>
                        setField("itemsPerPallet", e.target.value)
                      }
                      placeholder="240"
                    />
                  </Field>
                  <Field label="Формат">
                    <input
                      className={inputClass}
                      value={draft.format}
                      onChange={(e) => setField("format", e.target.value)}
                      placeholder="1NF"
                    />
                  </Field>
                  <Field label="Марка прочности">
                    <input
                      className={inputClass}
                      value={draft.strengthGrade}
                      onChange={(e) => setField("strengthGrade", e.target.value)}
                      placeholder="M150"
                    />
                  </Field>
                  <Field label="Морозостойкость">
                    <input
                      className={inputClass}
                      value={draft.frostResistance}
                      onChange={(e) =>
                        setField("frostResistance", e.target.value)
                      }
                      placeholder="F100"
                    />
                  </Field>
                  <Field label="Водопоглощение">
                    <input
                      className={inputClass}
                      value={draft.waterAbsorption}
                      onChange={(e) =>
                        setField("waterAbsorption", e.target.value)
                      }
                      placeholder="5%"
                    />
                  </Field>
                  <Field label="Пустотность">
                    <input
                      className={inputClass}
                      value={draft.hollowness}
                      onChange={(e) => setField("hollowness", e.target.value)}
                      placeholder="Полнотелый"
                    />
                  </Field>
                </div>
              </section>

              <section className="mt-8 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#E07A22]">
                      Варианты, размеры и цены · {draft.variants.length}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-white/40">
                      Размерные варианты объединяются в одной карточке через
                      подпись размера.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addVariant}
                    className="flex items-center gap-1.5 rounded-lg border border-[#E07A22]/50 bg-[#E07A22]/10 px-3 py-1.5 text-xs font-medium text-[#E07A22] transition-spec hover:bg-[#E07A22] hover:text-[#111113]"
                  >
                    <Plus size={13} strokeWidth={1.5} /> Добавить вариант
                  </button>
                </div>

                <div className="mt-3 space-y-3">
                  {draft.variants.map((v, i) => {
                    const preview = v.previewUrl || undefined;
                    return (
                      <div
                        key={v.id ?? `new-${i}`}
                        className="rounded-xl border border-white/10 bg-[#1A1A1D] p-4"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#111113]">
                            <AdminImage
                              src={preview}
                              alt={v.colorName || "Вариант"}
                            />
                            {uploadingIdx === i && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                                <Loader2
                                  size={18}
                                  className="animate-spin text-[#E07A22]"
                                />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                              <p className="font-mono text-[11px] tabular-nums text-white/40">
                                Вариант {i + 1}
                                {v.id ? ` · ${v.id}` : " · новый"}
                              </p>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => moveVariant(i, -1)}
                                  disabled={i === 0}
                                  aria-label="Поднять вариант"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-spec hover:text-white disabled:opacity-30"
                                >
                                  <ArrowUp size={13} strokeWidth={1.5} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveVariant(i, 1)}
                                  disabled={i === draft.variants.length - 1}
                                  aria-label="Опустить вариант"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-spec hover:text-white disabled:opacity-30"
                                >
                                  <ArrowDown size={13} strokeWidth={1.5} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeVariant(i)}
                                  disabled={draft.variants.length <= 1}
                                  aria-label="Удалить вариант"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/30 text-red-400/70 transition-spec hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                                >
                                  <Trash2 size={13} strokeWidth={1.5} />
                                </button>
                              </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                              <Field label="Артикул (SKU)">
                                <input
                                  className={`${inputClass} font-mono tabular-nums`}
                                  value={v.sku}
                                  onChange={(e) =>
                                    setVariant(i, { sku: e.target.value })
                                  }
                                  placeholder="MMZ2,5х2,0"
                                />
                              </Field>
                              <Field label="Цвет / название">
                                <input
                                  className={inputClass}
                                  value={v.colorName}
                                  onChange={(e) =>
                                    setVariant(i, { colorName: e.target.value })
                                  }
                                  placeholder="Стандарт"
                                />
                              </Field>
                              <Field
                                label="Подпись размера"
                                hint="Для переключателя типоразмеров"
                              >
                                <input
                                  className={inputClass}
                                  value={v.sizeLabel}
                                  onChange={(e) =>
                                    setVariant(i, { sizeLabel: e.target.value })
                                  }
                                  placeholder="2,5×2,0 м"
                                />
                              </Field>
                              <Field label="Цена, BYN">
                                <input
                                  className={`${inputClass} font-mono tabular-nums`}
                                  inputMode="decimal"
                                  value={v.priceByn}
                                  onChange={(e) =>
                                    setVariant(i, { priceByn: e.target.value })
                                  }
                                  placeholder="0"
                                />
                              </Field>
                              <Field label="Срок изготовления, дней">
                                <input
                                  className={`${inputClass} font-mono tabular-nums`}
                                  inputMode="numeric"
                                  value={v.leadTimeDays}
                                  onChange={(e) =>
                                    setVariant(i, {
                                      leadTimeDays: e.target.value,
                                    })
                                  }
                                  placeholder="7"
                                />
                              </Field>
                              <Field label="Поверхность">
                                <input
                                  className={inputClass}
                                  value={v.surfaceFinish}
                                  onChange={(e) =>
                                    setVariant(i, {
                                      surfaceFinish: e.target.value,
                                    })
                                  }
                                  placeholder="Полимерное"
                                />
                              </Field>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setVariant(i, { onRequest: !v.onRequest })
                                }
                                className={`flex h-8 items-center justify-center rounded-lg border px-3 text-xs font-medium transition-spec ${
                                  v.onRequest
                                    ? "border-[#E07A22]/50 bg-[#E07A22]/15 text-[#E07A22]"
                                    : "border-white/10 bg-white/5 text-white/45 hover:text-white"
                                }`}
                              >
                                {v.onRequest
                                  ? "● Цена по запросу"
                                  : "○ Цена по запросу"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setVariant(i, { inStock: !v.inStock })
                                }
                                className={`flex h-8 items-center justify-center rounded-lg border px-3 text-xs font-medium transition-spec ${
                                  v.inStock
                                    ? "border-[#3D8B52]/50 bg-[#3D8B52]/15 text-[#7BC79B]"
                                    : "border-white/10 bg-white/5 text-white/45 hover:text-white"
                                }`}
                              >
                                {v.inStock ? "● В наличии" : "○ Под заказ"}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-white/[0.06] pt-3">
                          <div className="flex items-center gap-2">
                            <span className={labelClass + " mb-0"}>Свотч</span>
                            <input
                              type="color"
                              value={
                                /^#[0-9a-fA-F]{6}$/.test(v.swatchHex)
                                  ? v.swatchHex
                                  : "#8A8A8E"
                              }
                              onChange={(e) =>
                                setVariant(i, { swatchHex: e.target.value })
                              }
                              className="h-8 w-10 cursor-pointer rounded border border-white/10 bg-transparent p-0.5"
                              aria-label="Цвет свотча"
                            />
                            <span className="font-mono text-[11px] tabular-nums text-white/50">
                              {v.swatchHex}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {SWATCH_PRESETS.map((preset) => (
                              <button
                                key={preset.hex}
                                type="button"
                                title={preset.label}
                                onClick={() =>
                                  setVariant(i, { swatchHex: preset.hex })
                                }
                                style={{ backgroundColor: preset.hex }}
                                className={`h-5 w-5 rounded-full border transition-transform hover:scale-110 ${
                                  v.swatchHex.toLowerCase() ===
                                  preset.hex.toLowerCase()
                                    ? "border-[#E07A22] ring-2 ring-[#E07A22]/40"
                                    : "border-white/20"
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <input
                            ref={(el) => {
                              fileRefs.current[i] = el;
                            }}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void uploadImage(i, file);
                              e.target.value = "";
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => fileRefs.current[i]?.click()}
                            disabled={uploadingIdx === i}
                            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 transition-spec hover:border-[#E07A22]/50 hover:text-white disabled:opacity-40"
                          >
                            {uploadingIdx === i ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <ImagePlus size={13} strokeWidth={1.5} />
                            )}
                            {v.imageFile ? "Заменить фото" : "Загрузить фото"}
                          </button>
                          <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-white/50 transition-spec hover:text-white/80">
                            <input
                              type="checkbox"
                              checked={v.darkenBg}
                              onChange={(e) =>
                                setVariant(i, { darkenBg: e.target.checked })
                              }
                              className="h-3.5 w-3.5 accent-[#E07A22]"
                            />
                            Автозатемнение фона
                          </label>
                          {v.hasImage && (
                            <button
                              type="button"
                              onClick={() =>
                                setVariant(i, {
                                  imageMode: "none",
                                  imageFile: undefined,
                                  previewUrl: "",
                                  hasImage: false,
                                })
                              }
                              className="text-[11px] text-white/40 underline-offset-2 transition-spec hover:text-red-400 hover:underline"
                            >
                              убрать фото
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setVariant(i, {
                              overridesOpen: !v.overridesOpen,
                            })
                          }
                          className="mt-3 flex items-center gap-1.5 text-left text-[11px] font-medium uppercase tracking-wider text-white/40 transition-spec hover:text-[#E07A22]"
                        >
                          <ChevronDown
                            size={13}
                            strokeWidth={1.5}
                            className={`shrink-0 transition-transform ${
                              v.overridesOpen ? "rotate-180" : ""
                            }`}
                          />
                          Размер, вес и индивидуальные характеристики варианта
                        </button>
                        {v.overridesOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            transition={{ duration: 0.2, ease: EASE }}
                            className="mt-2 overflow-hidden"
                          >
                            <p className="mb-2 text-[11px] text-white/35">
                              Пустое поле — берётся значение из параметров товара.
                            </p>
                            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                              <Field label="Габариты варианта">
                                <input
                                  className={`${inputClass} font-mono text-xs tabular-nums`}
                                  value={v.dimensions}
                                  onChange={(e) =>
                                    setVariant(i, {
                                      dimensions: e.target.value,
                                    })
                                  }
                                  placeholder="2500×2000 мм"
                                />
                              </Field>
                              <Field label="Вес варианта, кг">
                                <input
                                  className={`${inputClass} font-mono text-xs tabular-nums`}
                                  inputMode="decimal"
                                  value={v.weightKg}
                                  onChange={(e) =>
                                    setVariant(i, { weightKg: e.target.value })
                                  }
                                  placeholder="36"
                                />
                              </Field>
                              <Field label="Расход/м² варианта">
                                <input
                                  className={`${inputClass} font-mono text-xs tabular-nums`}
                                  inputMode="decimal"
                                  value={v.consumptionPerM2}
                                  onChange={(e) =>
                                    setVariant(i, {
                                      consumptionPerM2: e.target.value,
                                    })
                                  }
                                  placeholder="16"
                                />
                              </Field>
                              <Field label="На поддоне (вариант)">
                                <input
                                  className={`${inputClass} font-mono text-xs tabular-nums`}
                                  inputMode="numeric"
                                  value={v.itemsPerPallet}
                                  onChange={(e) =>
                                    setVariant(i, {
                                      itemsPerPallet: e.target.value,
                                    })
                                  }
                                  placeholder="240"
                                />
                              </Field>
                              <Field label="Формат варианта">
                                <input
                                  className={`${inputClass} font-mono text-xs tabular-nums`}
                                  value={v.format}
                                  onChange={(e) =>
                                    setVariant(i, { format: e.target.value })
                                  }
                                />
                              </Field>
                              <Field label="Марка прочности">
                                <input
                                  className={`${inputClass} font-mono text-xs tabular-nums`}
                                  value={v.strengthGrade}
                                  onChange={(e) =>
                                    setVariant(i, {
                                      strengthGrade: e.target.value,
                                    })
                                  }
                                />
                              </Field>
                              <Field label="Морозостойкость">
                                <input
                                  className={`${inputClass} font-mono text-xs tabular-nums`}
                                  value={v.frostResistance}
                                  onChange={(e) =>
                                    setVariant(i, {
                                      frostResistance: e.target.value,
                                    })
                                  }
                                />
                              </Field>
                              <Field label="Водопоглощение">
                                <input
                                  className={`${inputClass} font-mono text-xs tabular-nums`}
                                  value={v.waterAbsorption}
                                  onChange={(e) =>
                                    setVariant(i, {
                                      waterAbsorption: e.target.value,
                                    })
                                  }
                                />
                              </Field>
                              <Field label="Пустотность">
                                <input
                                  className={`${inputClass} font-mono text-xs tabular-nums`}
                                  value={v.hollowness}
                                  onChange={(e) =>
                                    setVariant(i, { hollowness: e.target.value })
                                  }
                                />
                              </Field>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            <div className="border-t border-white/10 bg-[#141416] px-4 py-3.5 sm:px-6 sm:py-4">
              {error && (
                <p
                  role="alert"
                  className="mb-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
                >
                  {error}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-white/60 transition-spec hover:text-white"
                >
                  Отмена
                </button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => void save()}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-[#E07A22] px-5 py-2.5 text-sm font-semibold text-[#111113] transition-spec hover:bg-[#F08A32] disabled:opacity-50"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  {product ? "Сохранить товар" : "Создать товар"}
                </motion.button>
              </div>
            </div>
          </motion.aside>
    </>
  );
}

function slugName(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-zA-Zа-яА-Я0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "product"
  );
}
