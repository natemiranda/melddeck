# melddeck

A two-deck DJ practice app for learning to mix by ear. It is a Mac desktop app built with Electron.

## What makes it different

It coaches instead of doing the work for you. There is no automatic sync. Two blobs on screen move together as the tempos get closer, and merge when they match.

## Features

- Two decks with waveforms, cue points, loops, pitch control, a three-band EQ and a filter
- Tempo and musical key detected when a track loads
- Suggestions for tracks that go well together, by key and tempo
- A random pairing drill for practice
- Set recording

## Run it

You need Node.js and a Mac.

```
npm install
npm start
```

The version history is in [CHANGELOG.md](CHANGELOG.md). No music is included. Pitch changes use the [rubberband-wasm](https://www.npmjs.com/package/rubberband-wasm) package, which is licensed under GPLv2.

I designed it and built it with help from Claude, an AI assistant.
