# Class Music Room

Eight browser music toys for a classroom, served with GitHub Pages:

- `monster-band/` – a monster band that plays a beat grid; four bands (drum kit, timpani, woodblocks and congas) can each play the same beat (built on Chrome Music Lab's Rhythm, Apache License 2.0)
- `kandinsky/` – Kandinsky Studio, draw lines and shapes and hear them played
- `song-maker/` – Class Song Maker, a melody and drum grid
- `hand-band/` – Hand Band, play music by moving your hands in front of a webcam (MediaPipe hand tracking, Apache License 2.0)
- `sticker-song/` – Sticker Song, students put neon dot stickers on a printed grid and the teacher scans each sheet with the webcam; the pieces line up into one class song (same sounds as Class Song Maker)
- `draw-song/` – Draw a Song, students draw on a printed sheet with a pen or pencil and fill in bubbles for the instruments they want; the teacher scans each one with the webcam and a light sweeps across each drawing, playing the lines like a music box, always pentatonic (same scanner as Sticker Song)
- `mystery-melody/` – Mystery Melody, a guessing game: the teacher plays a melody on the computer keyboard where nobody can see it, and the class picks the picture that matches; it also has traditional Christmas songs to guess
- `studio/` – Arrangement Studio, drag the beats, sticker songs and drawings the class made onto one big score, add ready-made rhythms, play along on a piano, and save the result. Pieces made on the same computer show up by themselves; in Monster Band, type a student name and press **Keep beat**

Each toy saves its settings in the browser that uses it. Every toy also has **Save session** and **Open session** buttons: Save session puts the class's work in a file, and Open session brings it back later, on any computer. (`session.js` adds these buttons.)

## Acknowledgments

Several of these toys are our own versions of experiments from [Chrome Music Lab](https://musiclab.chromeexperiments.com/) by Google Creative Lab.  Chrome Music Lab had the original ideas; we re-implemented and extended them for our class:

- Monster Band is an extended version of Chrome Music Lab's Rhythm, built on its code (Apache License 2.0).
- Kandinsky Studio is our re-implementation of Chrome Music Lab's Kandinsky.
- Class Song Maker is our re-implementation of Chrome Music Lab's Song Maker.

Hand Band uses [MediaPipe](https://github.com/google-ai-edge/mediapipe) hand tracking (Google, Apache License 2.0).
