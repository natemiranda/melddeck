# melddeck

A two-deck DJ app for practicing beatmatching by ear. It's a Mac app built with Electron.

![Two tracks loaded, 1.6 BPM apart](images/almost-matched.png)

The two blobs in the middle move closer as you adjust the pitch, and they merge when the tempos match.

![The same tracks with their tempos matched](images/matched.png)

## Features

- Waveforms, cue points, loops, pitch, three-band EQ and a filter on both decks
- Finds the tempo and key of a track when you load it
- Suggests tracks that go together
- Picks a random pair for practice
- Records your set

## Running it

You need a Mac with Node.js.

```
npm install
npm start
```

No music is included. The changes in each version are in [CHANGELOG.md](CHANGELOG.md). It uses [rubberband-wasm](https://www.npmjs.com/package/rubberband-wasm) for pitch, which is licensed under GPLv2.

I designed it and built it with help from Claude.
