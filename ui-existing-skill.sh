#!/usr/bin/env bash
set -euo pipefail

echo "🛠 Установка скиллов для СУЩЕСТВУЮЩЕГО проекта с дизайн-системой..."

mkdir -p .agents/skills .devin/skills
TMP_DIR=$(mktemp -d)
trap 'rm -rf "$TMP_DIR"' EXIT

echo "📦 Скачивание Impeccable (для Devin)..."
git clone --depth 1 https://github.com/pbakaus/impeccable.git "$TMP_DIR/impeccable"
if [ -d "$TMP_DIR/impeccable/.devin/skills/impeccable" ]; then
  rm -rf ".devin/skills/impeccable"
  cp -r "$TMP_DIR/impeccable/.devin/skills/impeccable" ".devin/skills/"
  echo "  ✅ impeccable (установлен в .devin/skills/impeccable)"
fi

echo "📦 Скачивание taste-copywriting..."
git clone --depth 1 https://github.com/Leonxlnx/taste-skill.git "$TMP_DIR/taste"
if [ -d "$TMP_DIR/taste/skills/taste-copywriting" ]; then
  rm -rf ".agents/skills/taste-copywriting"
  cp -r "$TMP_DIR/taste/skills/taste-copywriting" ".agents/skills/"
  echo "  ✅ taste-copywriting"
fi

echo "📦 Скачивание QA и UI-скиллов Emil Kowalski..."
git clone --depth 1 https://github.com/emilkowalski/skills.git "$TMP_DIR/emil"
for skill in emil-design-eng mobile-native break-ui fix-layout-shift; do
  if [ -d "$TMP_DIR/emil/skills/$skill" ]; then
    rm -rf ".agents/skills/$skill"
    cp -r "$TMP_DIR/emil/skills/$skill" ".agents/skills/"
    echo "  ✅ $skill"
  fi
done

echo "🎉 Готово! Установленные скиллы:"
ls -1 .agents/skills/
ls -1 .devin/skills/
echo "💡 Совет: для работы CLI-детектора Impeccable (npx impeccable detect) убедитесь, что установлен Node.js 22+."

