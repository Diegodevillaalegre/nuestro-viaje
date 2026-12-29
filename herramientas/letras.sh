#!/bin/sh
# Baja las letras (licencia OFL) que usa build.mjs. También hace falta: pip install fonttools brotli
cd "$(dirname "$0")/.." && mkdir -p letras && cd letras
U=https://raw.githubusercontent.com/google/fonts/main/ofl
curl -fsSLO $U/delagothicone/DelaGothicOne-Regular.ttf; curl -fsSLO $U/mplusrounded1c/MPLUSRounded1c-Medium.ttf
curl -fsSLO $U/mplusrounded1c/MPLUSRounded1c-ExtraBold.ttf; curl -fsSLO $U/dotgothic16/DotGothic16-Regular.ttf
