#!/bin/bash
# Remote audit v2: bingbot crawl behaviour on toolsbar.cn (main site).
# Baota nginx "combined" format: $1=IP $4=[date $6="METHOD $7=path $8=proto" $9=status
set -u
LOG=/www/wwwlogs/toolsbar.cn.log

echo "== [1] bingbot status distribution by month =="
grep -i bingbot "$LOG" | awk '{print substr($4,9,3), $9}' | sort | uniq -c | sort -k2,2 -k3,3

echo
echo "== [2] bingbot 4xx/5xx top status+path, Nov 01-30 =="
grep -i bingbot "$LOG" | grep -E "Nov/2026" | awk '$9 ~ /^[45]/ {print $9, $7}' \
  | sort | uniq -c | sort -rn | head -20

echo
echo "== [3] bingbot 4xx/5xx per day, Nov 01-30 =="
grep -i bingbot "$LOG" | grep -E "Nov/2026" | awk '$9 ~ /^[45]/ {print substr($4,2,11)}' \
  | sort | uniq -c | sort -k2

echo
echo "== [4] bingbot top crawled paths, Dec 01-09 =="
grep -i bingbot "$LOG" | grep -E "Dec/2026" | awk '{print $7}' | sed 's/?.*//' \
  | sort | uniq -c | sort -rn | head -15

echo
echo "== [5] bingbot top crawled paths, Oct 15-31 =="
grep -i bingbot "$LOG" | grep -E "Oct/2026" | awk '{print $7}' | sed 's/?.*//' \
  | sort | uniq -c | sort -rn | head -15

echo
echo "== [6] bingbot requests carrying a query string =="
grep -i bingbot "$LOG" | awk '{if ($7 ~ /\?/) q++; t++} END {printf "with-query=%d total=%d pct=%.1f%%\n", q+0, t+0, (q+0)*100/(t+0)}'

echo
echo "== [7] other crawlers volume, Dec 01-09 =="
grep -E "Dec/2026" "$LOG" | grep -oiE "googlebot|bingbot|yandexbot|baiduspider|petalbot|semrushbot|ahrefsbot|gptbot|claudebot|applebot" \
  | tr 'A-Z' 'a-z' | sort | uniq -c | sort -rn
