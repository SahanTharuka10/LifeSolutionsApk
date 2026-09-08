#!/usr/bin/env python3
"""Render one line with a Microsoft neural voice (build-time only).

The app never calls this. generate-voice.mjs runs it once per scripted
line and writes public/voice/<lang>/<id>.mp3, which the installer ships.
"""

from __future__ import annotations

import argparse
import asyncio
import sys

import edge_tts
from edge_tts.communicate import Communicate

# Neural voices are synthesised at 24 kHz. 96 kbps is the highest CBR
# this endpoint returns audio for; 160/192 kbps come back silent.
OUTPUT_FORMAT = "audio-24khz-96kbitrate-mono-mp3"
STOCK_FORMAT = "audio-24khz-48kbitrate-mono-mp3"


def _use_high_bitrate() -> None:
    stream = Communicate._Communicate__stream
    consts = []
    for item in stream.__code__.co_consts:
        if type(item).__name__ == "code" and item.co_name == "send_command_request":
            inner = tuple(
                s.replace(STOCK_FORMAT, OUTPUT_FORMAT) if isinstance(s, str) else s
                for s in item.co_consts
            )
            item = item.replace(co_consts=inner)
        consts.append(item)
    stream.__code__ = stream.__code__.replace(co_consts=tuple(consts))


async def _render(text: str, voice: str, rate: str, pitch: str, out: str) -> None:
    communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, volume="+0%")
    await communicate.save(out)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--text", default="")
    parser.add_argument("--file", default="")
    parser.add_argument("--voice", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--rate", default="-8%")
    parser.add_argument("--pitch", default="+0Hz")
    args = parser.parse_args()

    text = args.text
    if args.file:
        with open(args.file, encoding="utf-8") as fh:
            text = fh.read()
    if not text.strip():
        print("Pass --text or --file with the line to speak.", file=sys.stderr)
        return 2

    _use_high_bitrate()
    try:
        asyncio.run(_render(text, args.voice, args.rate, args.pitch, args.out))
    except Exception as err:  # noqa: BLE001 — CLI: print and exit non-zero
        print(str(err), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
