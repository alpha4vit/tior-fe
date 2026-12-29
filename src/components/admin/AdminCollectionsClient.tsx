"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import type {
  AdminCollection,
  AdminCollectionInput,
} from "@/lib/admin/types";
import { AdminImage } from "./AdminImage";
import { Field, inputClass, textareaClass } from "./AdminUi";

const EASE = [0.22, 1, 0.36, 1] as const;

export function AdminCollectionsClient({
  onNotify,
}: {
  onNotify: (message: string) => void;
}) {
  const router = useRouter();
  const [items, setItems] = useState<AdminCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCollection | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCollection | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/collections", { cache: "no-store" });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => null)) as
        | { items?: AdminCollection[]; error?: string }
        | null;
      if (!res.ok || !data || !Array.isArray(data.items)) {
        throw new Error(data?.error ?? "Не удалось загрузить коллекции");
      }
      setItems(data.items);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Не удалось загрузить коллекции"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, { title: string; items: AdminCollection[] }>();
    for (const item of items) {
      const group = map.get(item.family) ?? {
        title: item.familyTitle || item.family,
        items: [],
      };
      group.items.push(item);
      map.set(item.family, group);
    }
    return [...map.entries()].map(([family, group]) => ({
      family,
      ...group,
    }));
  }, [items]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/collections/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Не удалось удалить коллекцию");
      }
      onNotify(`Коллекция «${deleteTarget.title}» удалена`);
      setDeleteTarget(null);
      await load(true);
    } catch (e) {
      onNotify(
        e instanceof Error ? e.message : "Не удалось удалить коллекцию"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold tracking-tight">
            Коллекции заборов
          </h2>
          <p className="mt-0.5 text-xs text-white/40">
            Карточки коллекций на страницах заборов, калькулятора и в смете.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void load(true)}
            disabled={refreshing || loading}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-[13px] text-white/60 transition-spec hover:border-white/25 hover:text-white disabled:opacity-40"
          >
            <RefreshCw
              size={14}
              strokeWidth={1.5}
              className={refreshing ? "animate-spin" : ""}
            />
            Обновить
          </button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setEditing(null);
              setEditorOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-lg bg-[#E07A22] px-4 py-2 text-[13px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32]"
          >
            <Plus size={15} strokeWidth={2} />
            Новая коллекция
          </motion.button>
        </div>
      </div>

      {loading ? (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#1A1A1D] py-16 text-sm text-white/45">
          <Loader2 size={16} className="animate-spin text-[#E07A22]" />
          Загружаю коллекции…
        </div>
      ) : error ? (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-red-500/25 bg-red-500/5 px-4 py-12 text-center">
          <AlertCircle size={20} className="text-red-400" />
          <p className="text-sm text-red-300">{error}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-lg border border-white/15 px-4 py-2 text-xs text-white/70 transition-spec hover:text-white"
          >
            Повторить
          </button>
        </div>
      ) : grouped.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-white/10 px-4 py-14 text-center text-sm text-white/50">
          Коллекций пока нет. Создайте первую.
        </div>
      ) : (
        <div className="mt-4 space-y-5">
          {grouped.map((group) => (
            <section key={group.family}>
              <div className="mb-2 flex items-baseline gap-2">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#E07A22]">
                  {group.title}
                </h3>
                <span className="font-mono text-[10px] tabular-nums text-white/30">
                  {group.family} · {group.items.length}
                </span>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1A1A1D]">
                <ul className="divide-y divide-white/[0.06]">
                  {group.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col gap-3 px-3 py-3 transition-colors hover:bg-white/[0.025] sm:flex-row sm:items-center sm:px-4"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#111113]">
                          <AdminImage src={item.imageUrl} alt={item.title} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {item.title}
                          </p>
                          <p className="mt-0.5 truncate font-mono text-[10px] text-white/35">
                            {item.id} · {item.slug}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            {item.tag && (
                              <span className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-white/55">
                                {item.tag}
                              </span>
                            )}
                            <span className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-white/55">
                              {item.estimatePriceByn != null
                                ? `~${item.estimatePriceByn.toFixed(2)} BYN/${item.priceUnit}`
                                : "цена по запросу"}
                            </span>
                            <span className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-white/40">
                              sort {item.sortOrder}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(item);
                            setEditorOpen(true);
                          }}
                          className="flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 text-xs text-white/70 transition-spec hover:border-[#E07A22]/50 hover:text-white"
                        >
                          <Pencil size={13} strokeWidth={1.5} />
                          Изменить
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Удалить ${item.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/25 text-red-400/70 transition-spec hover:bg-red-500/10 hover:text-red-400"
                        >
                          <Trash2 size={13} strokeWidth={1.5} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>
      )}

      {editorOpen && (
        <CollectionEditorDrawer
          key={editing?.id ?? "new-collection"}
          collection={editing}
          existing={items}
          onClose={() => setEditorOpen(false)}
          onSaved={(message) => {
            onNotify(message);
            void load(true);
          }}
        />
      )}

      {deleteTarget && (
        <>
          <motion.div
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              if (!deleting) setDeleteTarget(null);
            }}
          />
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-label="Удаление коллекции"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: EASE }}
              className="fixed left-1/2 top-1/2 z-[105] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-[#1A1A1D] p-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
                  <Trash2 size={18} strokeWidth={1.5} />
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  aria-label="Закрыть"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/50 transition-spec hover:text-white disabled:opacity-40"
                >
                  <X size={14} strokeWidth={1.5} />
                </button>
              </div>
              <h2 className="mt-4 text-base font-bold tracking-tight">
                Удалить коллекцию?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-white/50">
                «{deleteTarget.title}» перестанет отображаться на страницах
                заборов и в калькуляторе.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  className="rounded-lg border border-white/10 px-4 py-2 text-sm text-white/60 transition-spec hover:text-white disabled:opacity-40"
                >
                  Отмена
                </button>
                <button
                  type="button"
                  onClick={() => void confirmDelete()}
                  disabled={deleting}
                  className="flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition-spec hover:bg-red-400 disabled:opacity-50"
                >
                  {deleting && <Loader2 size={14} className="animate-spin" />}
                  Удалить
                </button>
              </div>
            </motion.div>
          </>
        )}
    </div>
  );
}

interface CollectionDraft {
  family: string;
  familyTitle: string;
  familySubtitle: string;
  fenceSlug: string;
  slug: string;
  sortOrder: string;
  tag: string;
  title: string;
  description: string;
  specs: { key: string; value: string }[];
  imageUrl: string;
  pricingType: string;
  estimatePriceByn: string;
  priceUnit: string;
}

let collectionKeySeq = 0;
function nextCollectionKey(): string {
  collectionKeySeq += 1;
  return `spec-${collectionKeySeq}`;
}

function toDraft(
  collection: AdminCollection | null,
  existing: AdminCollection[]
): CollectionDraft {
  if (!collection) {
    const first = existing[0];
    return {
      family: first?.family ?? "rancho",
      familyTitle: first?.familyTitle ?? "РАНЧО",
      familySubtitle: "",
      fenceSlug: first?.fenceSlug ?? "rancho",
      slug: "",
      sortOrder: "0",
      tag: "",
      title: "",
      description: "",
      specs: [],
      imageUrl: "",
      pricingType: "ON_REQUEST",
      estimatePriceByn: "",
      priceUnit: "м²",
    };
  }
  return {
    family: collection.family,
    familyTitle: collection.familyTitle,
    familySubtitle: collection.familySubtitle ?? "",
    fenceSlug: collection.fenceSlug,
    slug: collection.slug,
    sortOrder: String(collection.sortOrder),
    tag: collection.tag,
    title: collection.title,
    description: collection.description,
    specs: collection.specs.map((value) => ({
      key: nextCollectionKey(),
      value,
    })),
    imageUrl: collection.imageUrl,
    pricingType: collection.pricingType || "ON_REQUEST",
    estimatePriceByn:
      collection.estimatePriceByn != null
        ? String(collection.estimatePriceByn)
        : "",
    priceUnit: collection.priceUnit || "м²",
  };
}

function slugName(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "collection"
  );
}

function CollectionEditorDrawer({
  collection,
  existing,
  onClose,
  onSaved,
}: {
  collection: AdminCollection | null;
  existing: AdminCollection[];
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [draft, setDraft] = useState<CollectionDraft>(() =>
    toDraft(collection, existing)
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [darken, setDarken] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const setField = <K extends keyof CollectionDraft>(
    key: K,
    value: CollectionDraft[K]
  ) => setDraft((s) => ({ ...s, [key]: value }));

  const upload = async (file: File) => {
    setUploading(true);
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bucket", "collection");
    fd.append("name", slugName(draft.slug || draft.title || "collection"));
    fd.append("darken", String(darken));
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as {
        path?: string;
        error?: string;
      };
      if (!res.ok || !data.path) {
        throw new Error(data.error ?? "Не удалось загрузить изображение");
      }
      setDraft((s) => ({ ...s, imageUrl: data.path as string }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось загрузить изображение");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setError("");
    if (!draft.family.trim()) return setError("Укажите семейство (family)");
    if (!draft.slug.trim()) return setError("Укажите slug коллекции");
    if (!draft.title.trim()) return setError("Укажите название коллекции");
    const estimateText = draft.estimatePriceByn.trim().replace(",", ".");
    let estimate: number | null = null;
    if (estimateText) {
      estimate = Number(estimateText);
      if (!Number.isFinite(estimate)) {
        return setError("Некорректная ориентировочная цена");
      }
    }
    const sortNum = Number(draft.sortOrder.trim().replace(",", ".") || "0");
    if (!Number.isFinite(sortNum)) {
      return setError("Некорректный порядок сортировки");
    }
    const payload: AdminCollectionInput = {
      id: collection?.id,
      family: draft.family.trim(),
      familyTitle: draft.familyTitle.trim() || draft.family.trim(),
      familySubtitle: draft.familySubtitle.trim() || null,
      fenceSlug: draft.fenceSlug.trim() || draft.family.trim(),
      slug: draft.slug.trim(),
      sortOrder: Math.trunc(sortNum),
      tag: draft.tag.trim(),
      title: draft.title.trim(),
      description: draft.description.trim(),
      specs: draft.specs
        .map((s) => s.value.trim())
        .filter((v) => v.length > 0),
      imageUrl: draft.imageUrl.trim(),
      pricingType: draft.pricingType,
      estimatePriceByn: estimate,
      priceUnit: draft.priceUnit.trim() || "м²",
    };
    setSaving(true);
    try {
      const res = await fetch("/api/admin/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Не удалось сохранить коллекцию");
      }
      onSaved(collection ? "Коллекция сохранена" : "Коллекция создана");
      onClose();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Не удалось сохранить коллекцию"
      );
    } finally {
      setSaving(false);
    }
  };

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
        aria-label={collection ? "Редактирование коллекции" : "Новая коллекция"}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.25, ease: EASE }}
        className="fixed inset-y-0 right-0 z-[95] flex h-[100dvh] w-full max-w-2xl flex-col border-l border-white/10 bg-[#141416] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold tracking-tight">
              {collection ? "Редактировать коллекцию" : "Новая коллекция"}
            </h2>
            <p className="truncate font-mono text-[11px] text-white/40">
              {collection ? collection.id : "Карточка коллекции забора"}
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
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Название коллекции" className="sm:col-span-2">
              <input
                className={inputClass}
                value={draft.title}
                onChange={(e) => setField("title", e.target.value)}
                placeholder="Например: Ранчо Strong"
              />
            </Field>
            <Field label="Семейство (family)">
              <input
                className={`${inputClass} font-mono`}
                value={draft.family}
                onChange={(e) => setField("family", e.target.value)}
                placeholder="rancho"
              />
            </Field>
            <Field label="Slug коллекции">
              <input
                className={`${inputClass} font-mono`}
                value={draft.slug}
                onChange={(e) => setField("slug", e.target.value)}
                placeholder="strong"
              />
            </Field>
            <Field label="Название семейства">
              <input
                className={inputClass}
                value={draft.familyTitle}
                onChange={(e) => setField("familyTitle", e.target.value)}
                placeholder="РАНЧО"
              />
            </Field>
            <Field label="Описание семейства">
              <input
                className={inputClass}
                value={draft.familySubtitle}
                onChange={(e) => setField("familySubtitle", e.target.value)}
              />
            </Field>
            <Field label="fenceSlug">
              <input
                className={`${inputClass} font-mono`}
                value={draft.fenceSlug}
                onChange={(e) => setField("fenceSlug", e.target.value)}
                placeholder="rancho"
              />
            </Field>
            <Field label="Тег / бейдж">
              <input
                className={inputClass}
                value={draft.tag}
                onChange={(e) => setField("tag", e.target.value)}
                placeholder="Strong"
              />
            </Field>
            <Field label="Порядок сортировки">
              <input
                className={`${inputClass} font-mono tabular-nums`}
                inputMode="numeric"
                value={draft.sortOrder}
                onChange={(e) => setField("sortOrder", e.target.value)}
                placeholder="0"
              />
            </Field>
            <Field label="Тип цены">
              <select
                className={inputClass}
                value={draft.pricingType}
                onChange={(e) => setField("pricingType", e.target.value)}
              >
                <option value="ON_REQUEST" className="bg-[#1A1A1D]">
                  ON_REQUEST — по запросу
                </option>
                <option value="FROM" className="bg-[#1A1A1D]">
                  FROM — от
                </option>
                <option value="FIXED" className="bg-[#1A1A1D]">
                  FIXED — фиксированная
                </option>
              </select>
            </Field>
            <Field label="Ориентировочная цена, BYN">
              <input
                className={`${inputClass} font-mono tabular-nums`}
                inputMode="decimal"
                value={draft.estimatePriceByn}
                onChange={(e) => setField("estimatePriceByn", e.target.value)}
                placeholder="55"
              />
            </Field>
            <Field label="Единица цены">
              <input
                className={inputClass}
                value={draft.priceUnit}
                onChange={(e) => setField("priceUnit", e.target.value)}
                placeholder="м²"
              />
            </Field>
            <Field label="Описание" className="sm:col-span-2">
              <textarea
                className={`${textareaClass} min-h-[120px]`}
                value={draft.description}
                onChange={(e) => setField("description", e.target.value)}
                placeholder="Краткое описание коллекции"
              />
            </Field>
          </div>

          <section className="mt-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#E07A22]">
                  Фото коллекции
                </h3>
                <p className="mt-1 text-xs text-white/40">
                  Путь из /public или загрузите новый файл.
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#111113] sm:w-44">
                <AdminImage src={draft.imageUrl} alt={draft.title || "Коллекция"} />
              </div>
              <div className="min-w-0 flex-1 space-y-2.5">
                <input
                  className={`${inputClass} font-mono text-xs`}
                  value={draft.imageUrl}
                  onChange={(e) => setField("imageUrl", e.target.value)}
                  placeholder="/images/fences/collections/file.jpg"
                  aria-label="Путь к изображению коллекции"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void upload(file);
                      e.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 transition-spec hover:border-[#E07A22]/50 hover:text-white disabled:opacity-40"
                  >
                    {uploading ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <UploadCloud size={13} strokeWidth={1.5} />
                    )}
                    Загрузить фото
                  </button>
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-white/50 transition-spec hover:text-white/80">
                    <input
                      type="checkbox"
                      checked={darken}
                      onChange={(e) => setDarken(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#E07A22]"
                    />
                    Автозатемнение фона
                  </label>
                  {draft.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setField("imageUrl", "")}
                      className="text-[11px] text-white/40 transition-spec hover:text-red-400"
                    >
                      очистить
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#E07A22]">
                  Характеристики коллекции · {draft.specs.length}
                </h3>
                <p className="mt-1 text-xs text-white/40">
                  Короткие пункты-характеристики под описанием.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft((s) => ({
                    ...s,
                    specs: [
                      ...s.specs,
                      { key: nextCollectionKey(), value: "" },
                    ],
                  }))
                }
                className="flex items-center gap-1.5 rounded-lg border border-[#E07A22]/50 bg-[#E07A22]/10 px-3 py-1.5 text-xs font-medium text-[#E07A22] transition-spec hover:bg-[#E07A22] hover:text-[#111113]"
              >
                <Plus size={13} strokeWidth={1.5} /> Добавить пункт
              </button>
            </div>
            {draft.specs.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-white/10 p-4 text-xs text-white/35">
                Пунктов пока нет.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {draft.specs.map((spec, index) => (
                  <div key={spec.key} className="flex items-start gap-1.5">
                    <input
                      className={inputClass}
                      value={spec.value}
                      onChange={(e) =>
                        setDraft((s) => ({
                          ...s,
                          specs: s.specs.map((x) =>
                            x.key === spec.key
                              ? { ...x, value: e.target.value }
                              : x
                          ),
                        }))
                      }
                      placeholder="Например: Срок изготовления 5–7 дней"
                      aria-label={`Характеристика коллекции ${index + 1}`}
                    />
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((s) => {
                            if (index === 0) return s;
                            const arr = [...s.specs];
                            [arr[index - 1], arr[index]] = [
                              arr[index],
                              arr[index - 1],
                            ];
                            return { ...s, specs: arr };
                          })
                        }
                        disabled={index === 0}
                        aria-label="Поднять пункт"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-spec hover:text-white disabled:opacity-30"
                      >
                        <ArrowUp size={13} strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((s) => {
                            if (index === s.specs.length - 1) return s;
                            const arr = [...s.specs];
                            [arr[index], arr[index + 1]] = [
                              arr[index + 1],
                              arr[index],
                            ];
                            return { ...s, specs: arr };
                          })
                        }
                        disabled={index === draft.specs.length - 1}
                        aria-label="Опустить пункт"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-spec hover:text-white disabled:opacity-30"
                      >
                        <ArrowDown size={13} strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((s) => ({
                            ...s,
                            specs: s.specs.filter((x) => x.key !== spec.key),
                          }))
                        }
                        aria-label="Удалить пункт"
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
              {collection ? "Сохранить коллекцию" : "Создать коллекцию"}
            </motion.button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
