#!/usr/bin/env bash
# Fail if a demo CSS/JS file has a colour code outside the token block (.frame / .frame.dark)
# or the demo toolbar (.tool, not part of the app). Usage: tools/check-tokens.sh [demo-dir...]
set -u
dirs=("$@"); [ ${#dirs[@]} -eq 0 ] && dirs=(docs/specs/sprint-*/design/demo docs/specs/design/demo)
bad=0
for d in "${dirs[@]}"; do
  [ -d "$d" ] || continue
  out=$(grep -nE '#[0-9A-Fa-f]{3,8}\b|rgba?\(' "$d"/css/*.css "$d"/js/*.js "$d"/js/screens/*.js 2>/dev/null \
    | grep -vE ':[0-9]+:(\.frame|  --|:root|\.tool|body)' \
    | grep -vE '\.tool|rgba\(47,45,51|rgba\(0,0,0|#fff\b|#22323a')
  if [ -n "$out" ]; then echo "Colour outside tokens in $d:"; echo "$out" | cut -c1-160; bad=1; fi
done
[ $bad -eq 0 ] && echo "check-tokens: OK"
exit $bad
