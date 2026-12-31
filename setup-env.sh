#!/data/data/com.termux/files/usr/bin/bash
set -e

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

echo "POCKETMARKET Supabase environment setup"
echo "Project URL: https://knlvomzivtzxyeubaszt.supabase.co"
echo "Use only the browser-safe publishable key or legacy anon public key."
echo "Do NOT paste a service_role or sb_secret key."
echo
printf "Paste your Supabase publishable/anon key (input hidden): "
read -r -s SUPABASE_KEY
printf "\n"

if [ "${#SUPABASE_KEY}" -lt 20 ]; then
  echo "The key looks too short. No .env file was changed."
  unset SUPABASE_KEY
  exit 1
fi

case "$SUPABASE_KEY" in
  sb_secret_*|*service_role*)
    echo "A secret/service_role key is not allowed in frontend .env. No file was changed."
    unset SUPABASE_KEY
    exit 1
    ;;
esac

# Legacy Supabase anon/service-role keys are JWTs. Reject service_role JWT payloads.
if [[ "$SUPABASE_KEY" == eyJ* ]]; then
  TOKEN_PAYLOAD="$(printf '%s' "$SUPABASE_KEY" | cut -d '.' -f 2 | tr '_-' '/+' | base64 -d 2>/dev/null || true)"
  if printf '%s' "$TOKEN_PAYLOAD" | grep -Eq '"role"[[:space:]]*:[[:space:]]*"service_role"'; then
    echo "This is a service_role key, which must never be used in frontend .env. No file was changed."
    unset SUPABASE_KEY TOKEN_PAYLOAD
    exit 1
  fi
  unset TOKEN_PAYLOAD
fi

cat > .env <<EOF
VITE_SUPABASE_URL=https://knlvomzivtzxyeubaszt.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=${SUPABASE_KEY}
EOF

unset SUPABASE_KEY
echo ".env created successfully."
echo "The key was entered locally and was not sent to this chat."
