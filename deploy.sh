#!/usr/bin/env bash
# פרסום האתר השיווקי לשתי האפליקציות.
#
# הדומיין agropulse.cloud קשור ל-agropulse-cloud בלבד; agropulse-site על התוכנית
# החינמית ומחזיק רק את כתובת ה-azurewebsites. פרסום לאחת בלבד משאיר את השנייה ישנה.
#
# בכוונה לא az webapp up --html: הוא מחזיר את הפקודה ההתחלתית ל-pm2 serve,
# ואז האתר חוזר להיות מוגש בלי דחיסה ובלי Cache-Control.
set -uo pipefail   # בכוונה בלי -e: כשל בפרסום לאפליקציה אחת לא יבטל את השנייה
cd "$(dirname "$0")"

RG=AGROPULSE
ZIP=$(mktemp -d)/site.zip
zip -q -r "$ZIP" . \
  -x '.git/*' -x '.azure/*' -x '.design/*' -x '*.zip' -x 'deploy.sh' -x 'CONTENT.md' -x 'README.md'
echo "package: $(du -h "$ZIP" | cut -f1)"

for app in agropulse-cloud agropulse-site; do
  echo "== $app =="
  az webapp deploy -g "$RG" -n "$app" --src-path "$ZIP" --type zip --only-show-errors >/dev/null || echo "   (deploy reported a failure - checking what the server actually serves)"
  # exit 0 אינו הוכחה - בודקים מה השרת באמת מחזיר
  sleep 8
  curl -s -o /dev/null -H 'Accept-Encoding: br' \
    -w "   $app: %{http_code}  %{size_download}B  %{time_total}s\n" \
    "https://${app}.azurewebsites.net/demos.html"
done

echo "== domain =="
curl -s -o /dev/null -H 'Accept-Encoding: br' \
  -w "   agropulse.cloud: %{http_code}  %{size_download}B  ttfb=%{time_starttransfer}s\n" \
  https://agropulse.cloud/demos.html
