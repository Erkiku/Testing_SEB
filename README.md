# Matrix Greet 2027
A multi-stage New Year greeting: access screen, terminal boot, fake freeze, countdown, fireworks reveal. Plain HTML, CSS and JavaScript.

## Run
`python3 -m http.server 8000` in this folder, then open http://localhost:8000

## Personalise
Edit `CONFIG` at the top of `js/main.js`, or share a link like `?to=Rahul&from=Abhishek`.

## Audio (optional)
Put your own, permitted files in `assets/audio/`: `background.mp3`, `hacker-voice.mp3`, `typing.mp3`, `countdown.mp3`, `glitch.mp3`.
Without them, sounds are synthesised and the voice uses the device's speech engine (it differs per device). Missing files show as 404s in the browser's network log; this is harmless.

## Deploy on Vercel
Push the folder to GitHub, import it at vercel.com/new, choose preset "Other", no build command. Or run `npx vercel --prod` here.

## Test on a phone
Same Wi-Fi: open `http://<your-computer-ip>:8000`. Check sound after tapping the button, silent switch off (iPhone), all buttons, and rotation. iPhone Safari may not allow fullscreen.
