#!/bin/zsh -l
cd "${0:A:h}" || exit 1
./SmartDesk.command --pair
echo
read "?Pencereyi kapatmak için Enter tuşuna basın. "
