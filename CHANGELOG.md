# changelog

Scheme: feature-level changes bump the minor (v2.3 → v2.4 → v2.5…); tiny hotfixes use a third
number (v2.4.1).

## v2.10
the share build. `npm run share` emits `dist/melddeck-share.html` — the whole deck in one file
for friends: decks, mixer, blobs, crate, recording, and the rubber band keylock riding along
as embedded wasm. the library, goes-with, and surprise-me panels stay with the desktop app
(they need the catalog). the renderer is now dual-mode: desktop shell or plain browser.

## v2.9
melddeck.app (electron milestone 6 — the port is complete). electron-builder packages the deck
into a double-clickable mac app with a shyboy blob icon rendered by the deck's own canvas.
unsigned — built locally, personal use.

## v2.8
rubber band keylock (electron milestone 5). the homemade granular stretcher hands the keylock
job to the Rubber Band library (wasm, realtime mode, high-consistency pitch for smooth live
fader moves) inside the same audio worklet — cleaner stretching on wide tempo moves. turntable
mode and the whole WorkletEngine interface are unchanged; the deck code never noticed.

## v2.7
surprise me — the randomizer drill (electron milestone 4). one press picks a random track and
a random partner it belongs with (same rules as "goes with": camelot-compatible, tempo in
range) and loads both decks. same-region partners get first pick when the taste map knows them.
the blend is still yours to earn.

## v2.6
eject + a library that notices. each deck gets an eject button (stops, unloads the engine,
clears the surface). the music folder is now watched live — new, deleted, and renamed files
sync in on their own, and a rename is recognized by its (mtime, size) fingerprint so a track's
analysis and taste-region tag travel with the new name instead of being re-listened.

## v2.5
goes with — the compatible-songs panel (electron milestone 3). load a deck and the whole
catalog is asked what belongs next to it: camelot-compatible key and within a mixable tempo
range of the deck's effective bpm (±4/8/16%, default 8). same-region tracks float to the top,
the rest sort by tempo distance, and one press loads a candidate onto the other deck.

## v2.3
knob joined blob family, scope became its aura.

## v2.2
removed audio chip, scope became a blob.

## v2.1
layout fix, master knob, scope, versioning.

## v2.0
shyboy rebuild + keylock engine.

## v2.4
the library — a persistent catalog (electron milestones 1 + 2). the deck now runs as a native
mac window; a chosen music folder is scanned for audio (mp3/wav/flac/m4a/ogg/aac), each track
analyzed once with the existing bpm/key detectors, and everything remembered in sqlite
(better-sqlite3, cached by path + mtime — rescans only listen to what changed). library rows
carry the taste-region tags, persist them, and load straight onto either deck.
