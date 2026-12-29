# 주인장 인생 영화: 인타임 8부작

`reel/`의 블록 캐릭터 엔진을 같이 쓴다. 처음 한 번은 `cd reel && npm install`.

- `src/lib.js` 렌더러, 손목 숫자, 자막, 영수증 / `src/cast.js` 등장인물 / `src/sets.js` 배경 / `src/synth.py` 효과음 도구
- `ep1/` 1편: `timeline.json`(대사와 시간), `main.js`(장면), `audio.py`(소리), `voice/`(내레이션)

```
export NODE_PATH=$(npm root -g)
node intime/render.js ep1 stills 0.8,2.6 /tmp/st      # 장면 확인
node intime/render.js ep1 cover intime/ep1/cover.png  # 표지
node intime/render.js ep1 video intime/ep1/build/video.mp4
python3 intime/ep1/audio.py intime/ep1/build/mix.wav
ffmpeg -y -i intime/ep1/build/video.mp4 -i intime/ep1/build/mix.wav -af "loudnorm=I=-14:TP=-1.2:LRA=7,aresample=48000" -c:v copy -c:a aac -b:a 192k -ac 2 -movflags +faststart -shortest intime/ep1/intime_ep1.mp4
```
