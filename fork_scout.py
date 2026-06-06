#!/usr/bin/env python3
"""
Fork Scout — находит форки Augani/openreel-video с оригинальными коммитами.

Использование:
  python fork_scout.py --token ghp_xxxxxxxxx
  python fork_scout.py --token ghp_xxxxxxxxx --min-ahead 3
  python fork_scout.py --token ghp_xxxxxxxxx --output results.md
"""

import urllib.request
import urllib.error
import json
import time
import argparse
import sys
from datetime import datetime

REPO = "Augani/openreel-video"
BASE = "https://api.github.com"


def gh_get(url, token):
    req = urllib.request.Request(url)
    req.add_header("Accept", "application/vnd.github+json")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        raise RuntimeError(f"HTTP {e.code}: {body[:200]}")


def fetch_all_forks(token):
    forks = []
    page = 1
    owner, repo = REPO.split("/")
    while True:
        url = f"{BASE}/repos/{owner}/{repo}/forks?per_page=100&page={page}&sort=newest"
        print(f"  Страница {page}...", end=" ", flush=True)
        chunk = gh_get(url, token)
        if not isinstance(chunk, list) or not chunk:
            print("пусто")
            break
        forks.extend(chunk)
        print(f"загружено {len(forks)}")
        if len(chunk) < 100:
            break
        page += 1
        time.sleep(0.3)
    return forks


def compare(fork, upstream_branch, token):
    fork_branch = fork.get("default_branch") or upstream_branch
    fork_owner = fork["owner"]["login"]
    url = f"{BASE}/repos/{REPO}/compare/{upstream_branch}...{fork_owner}:{fork_branch}"
    data = gh_get(url, token)
    return data.get("ahead_by", 0), data.get("behind_by", 0)


def main():
    parser = argparse.ArgumentParser(description="Fork Scout для Augani/openreel-video")
    parser.add_argument("--token", required=True, help="GitHub Personal Access Token (ghp_...)")
    parser.add_argument("--branch", default="main", help="Ветка upstream (по умолчанию: main)")
    parser.add_argument("--min-ahead", type=int, default=1, help="Минимум коммитов вперёд (по умолчанию: 1)")
    parser.add_argument("--output", default="fork_results.md", help="Файл для результатов")
    args = parser.parse_args()

    print(f"\n🔍 Fork Scout — {REPO}")
    print(f"   Ветка: {args.branch} | Мин. коммитов: {args.min_ahead}\n")

    # 1. Load forks
    print("📦 Загружаем список форков...")
    try:
        forks = fetch_all_forks(args.token)
    except RuntimeError as e:
        print(f"\n❌ Ошибка при загрузке форков: {e}")
        sys.exit(1)

    print(f"\n✅ Всего форков: {len(forks)}")
    print(f"🔎 Сравниваем с upstream/{args.branch}...\n")

    # 2. Compare each
    results = []
    errors = 0
    for i, fork in enumerate(forks):
        name = fork["full_name"]
        print(f"  [{i+1:3d}/{len(forks)}] {name:<45}", end=" ", flush=True)
        try:
            ahead, behind = compare(fork, args.branch, args.token)
            if ahead >= args.min_ahead:
                results.append({
                    "name": name,
                    "url": fork["html_url"],
                    "ahead": ahead,
                    "behind": behind,
                    "stars": fork.get("stargazers_count", 0),
                    "lang": fork.get("language") or "?",
                    "pushed": fork.get("pushed_at", "")[:10],
                    "desc": (fork.get("description") or "").strip(),
                })
                print(f"✅ +{ahead} коммитов  (⭐{fork.get('stargazers_count',0)})")
            else:
                print(f"— ({ahead} коммитов)")
        except RuntimeError as e:
            errors += 1
            print(f"⚠️  {str(e)[:60]}")
        # Пауза каждые 20 запросов
        if (i + 1) % 20 == 0:
            time.sleep(0.5)

    # 3. Sort & save
    results.sort(key=lambda x: x["ahead"], reverse=True)

    print(f"\n{'='*60}")
    print(f"✅ Готово! Найдено форков с изменениями: {len(results)} / {len(forks)}")
    if errors:
        print(f"⚠️  Ошибок при сравнении: {errors}")
    print(f"{'='*60}\n")

    # Print top 20
    print("🏆 ТОП форков по количеству уникальных коммитов:\n")
    for r in results[:20]:
        print(f"  +{r['ahead']:3d} коммитов  {r['name']}")
        print(f"           {r['url']}")
        if r['desc']:
            print(f"           {r['desc'][:80]}")
        print()

    # Save markdown
    md = [f"# Fork Scout Results — {REPO}", f"_Дата: {datetime.now().strftime('%Y-%m-%d %H:%M')}_\n",
          f"**Найдено форков с изменениями:** {len(results)} из {len(forks)}\n",
          "| Форк | +Коммитов | -Отстаёт | ⭐ | Язык | Обновлён |",
          "|------|-----------|----------|-----|------|----------|"]
    for r in results:
        md.append(f"| [{r['name']}]({r['url']}) | +{r['ahead']} | -{r['behind']} | {r['stars']} | {r['lang']} | {r['pushed']} |")

    with open(args.output, "w", encoding="utf-8") as f:
        f.write("\n".join(md))
    print(f"💾 Результаты сохранены в: {args.output}")


if __name__ == "__main__":
    main()
