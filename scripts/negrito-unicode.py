#!/usr/bin/env python3
"""Converte **palavra** em negrito unicode (para LinkedIn). Uso: python3 scripts/negrito-unicode.py < texto.md > saida.md"""
import re
import sys
import unicodedata


def bold(s):
    out = []
    for ch in unicodedata.normalize("NFD", s):
        o = ord(ch)
        if 65 <= o <= 90:
            out.append(chr(0x1D5D4 + o - 65))
        elif 97 <= o <= 122:
            out.append(chr(0x1D5EE + o - 97))
        elif 48 <= o <= 57:
            out.append(chr(0x1D7EC + o - 48))
        else:
            out.append(ch)
    return unicodedata.normalize("NFC", "".join(out))


sys.stdout.write(re.sub(r"\*\*(.+?)\*\*", lambda m: bold(m.group(1)), sys.stdin.read()))
