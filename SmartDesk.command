#!/bin/zsh -l
cd "${0:A:h}" || exit 1
entry=server.cjs
if [[ "$1" == "--pair" ]]; then entry=media.cjs; fi
if ! command -v node >/dev/null; then
  nodes=("$HOME/Library/Application Support/Herd/config/nvm/versions/node/"*/bin/node(N) /opt/homebrew/bin/node(N) /usr/local/bin/node(N))
  if (( ! ${#nodes} )); then
    echo "Node.js bulunamadı."
    exit 1
  fi
  exec "$nodes[-1]" "$entry"
fi
exec node "$entry"
