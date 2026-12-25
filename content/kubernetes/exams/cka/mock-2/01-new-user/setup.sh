kubectl create namespace baikal
node control-plane openssl genrsa 2048 >"$WORK/mira.key"
chmod 600 "$WORK/mira.key"
node control-plane openssl req -new -key /dev/stdin -subj "/CN=mira/O=baikal-dev" <"$WORK/mira.key" >"$WORK/mira.csr"
grep -q 'BEGIN CERTIFICATE REQUEST' "$WORK/mira.csr"
