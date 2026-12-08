#!/bin/sh
# HG3 World / HG3ワールド (macOS, Linux): start the engine (HG3 Evolve) and open the browser
cd "$(dirname "$0")"
if [ ! -x hg3evolve/hg3evolve ]; then
  case "$(uname -s)-$(uname -m)" in
    Darwin-arm64) f=hg3evolve-darwin-arm64 ;;
    Darwin-*)     f=hg3evolve-darwin-amd64 ;;
    *)            f=hg3evolve-linux-amd64 ;;
  esac
  echo "Downloading HG3 Evolve (first time only) / HG3 Evolve をダウンロードします（初回だけ）..."
  mkdir -p hg3evolve
  curl -fL -o hg3evolve/hg3evolve "https://github.com/hortense667/HG3Evolve/releases/latest/download/$f" || exit 1
  chmod +x hg3evolve/hg3evolve
fi
(sleep 2; (open http://localhost:3939/ 2>/dev/null || xdg-open http://localhost:3939/ 2>/dev/null)) &
exec hg3evolve/hg3evolve serve -c .
