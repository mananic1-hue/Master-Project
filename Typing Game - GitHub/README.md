# Master-Project

## Run the typing lessons

Open `index.html` in a browser, or serve the repository with a local web server.
The page loads p5.js and the typing lesson interface from `alex_ui.js`.

Learn the Keys 1 and 2 have three levels each. Every level has three sections:
the first two show the practice keys side by side, and the final section uses
piano-style falling tiles. Key order is shuffled whenever a section is started
or restarted, with no identical keys back to back. In the first two sections,
the on-screen key bubbles bounce when pressed. In the final section, each tile
falls down a single lane into a press box and waits for the learner. Press the
physical key or click the box once the tile fits inside; there is no need to
wait for it to finish settling.
Typing Code has three levels: short words, short complete sentences, and longer
words. Word prompts and complete sentences are randomized on each start or
retry. The quiz generates new two-paragraph passages from combinations of
names, places, objects, and activities, avoiding repeats during the current
browser session. The sentence level shows each full sentence as you type.
Completed sections are saved automatically in the current browser and restored
when the game is opened again. Use **Reset Progress** on the lesson screen to
clear all saved lesson progress. This local save does not sync to other
browsers or devices.
Use **Style** to choose a Calm Blue, Soft Green, or Warm Sand theme. Themes
change the game background and typing text while keeping the layout and buttons
familiar. Turn on **High contrast** for a deep, theme-tinted background, bright
text, clearer outlines, and a brighter accent version of the selected theme.
Contrast mode keeps amber completion and coral error cues, so feedback does not
depend on distinguishing red from green. These choices are saved in the current
browser. The Style screen also lets you choose and preview the bundled Classic
key sound, a generated Soft thock, or a generated Bright pop; the generated
sounds use varied, layered clicks. Use the settings gear beside Home to adjust
background music volume, sound-effects volume, and screen brightness with
sliders. The sound-effects slider controls typing and error sounds. These
settings are saved in the current browser. Music loops on the lesson-list
screen using `launch.mp3`, switches to the bundled
`royaltyfreesongs-crimson-horizon-286315.mp3` for all lessons and the typing
test, and plays `congratulations.mp3` on the results screen. The launch track is
Mixkit's “Raising Me Higher” by Ahjay Stelino; the congratulations track is
Mixkit's “Dreaming Big” by Ahjay Stelino. Both are from Mixkit's free stock
music library: [Raising Me Higher](https://mixkit.co/free-stock-music/mood/positive/)
and [Dreaming Big](https://mixkit.co/free-stock-music/mood/positive/).
Typing Code and the typing test are case-sensitive and include punctuation.
Key drills accept either letter case. Use Shift for capital letters; the
on-screen keyboard also includes punctuation keys. The Test button opens a
two-paragraph typing challenge with mistake feedback and a results screen
showing speed, accuracy, mistakes, and elapsed time. Continuous progress bars
fill as you type and as lesson sections are completed.

To publish the project with GitHub Pages, set the Pages source to the repository
root; the root `index.html` opens the typing game in this folder.
