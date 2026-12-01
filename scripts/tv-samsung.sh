#!/bin/bash
# Build, sign with the `tvhome` Samsung certificate profile, install and launch on the bedroom TV.
# Package id must be exactly 10 alphanumerics or install fails with 118 "Load archive info fail".
set -euo pipefail
TV="${TV_IP:-192.168.4.84}:26101"
TIZEN="$HOME/tizen-studio/tools/ide/bin/tizen"
SDB="$HOME/tizen-studio/tools/sdb"
OUT=build/tizen

npm run build
rm -rf "$OUT" && mkdir -p "$OUT"
cp -R dist/. "$OUT"
cp tizen/config.xml tizen/icon.png "$OUT"
"$TIZEN" package -t wgt -s tvhome -- "$OUT" >/dev/null
mv "$OUT"/*.wgt build/home.wgt

"$SDB" connect "$TV" >/dev/null
"$SDB" -s "$TV" push build/home.wgt /home/owner/share/tmp/sdk_tools/tmp/home.wgt >/dev/null
"$SDB" -s "$TV" shell 0 vd_appinstall TvHomeXomw /home/owner/share/tmp/sdk_tools/tmp/home.wgt | grep -E "install (completed|failed)|reason"
"$TIZEN" run -s "$TV" -p TvHomeXomw.home
