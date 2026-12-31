# 주인장 인생 영화: 인타임 8부작

`reel/`의 블록 캐릭터 엔진을 같이 쓴다. 처음 한 번은 `cd reel && npm install`.

- `src/lib.js` 렌더러, 손목 숫자, 자막 / `src/look.js` 외곽선, 하늘, 배경 흐림, 시간 태그 / `src/cast.js` 등장인물 / `src/world.js` 넓은 배경(거리, 저택, 술집, 창고 등), `src/sets.js` 카페 / `src/synth.py` 효과음 도구
- `ep1/` 1편: `timeline.json`(대사와 시간), `main.js`(장면), `audio.py`(소리), `cut.py`(목소리 원본을 문장별로 자르고 timeline.json 생성), `voice/src.mp3`(내레이션 원본)
- `ep2/` 2편: 구성은 1편과 같음. 여러 편이 같이 쓰는 도구는 `src/stage.js`(연출, 자막, 빛), `src/props.js`(소품), `src/score.py`(음악, 효과음)에 있음. 아래 명령의 `ep1`을 `ep2`로 바꿔 쓰면 됨
- `ep3/` 3편: 구성은 2편과 같음. `cut.py`의 `CUT` 표가 목소리 원본의 문장별 구간. 일부 장면만 다시 뽑을 때는 `video ... 장면,장면`을 붙임
- `ep2v2/` 새 2편: 1편 뒷부분 + 2편 + 새 마무리. 마무리만 다른 두 버전 `intime_ep2_a.mp4`(엄마는 올 수 있을까), `intime_ep2_c.mp4`(1초가 모자라게 될 줄은). `make.py` 하나로 만들며, 쓰는 법은 파일 맨 위에 있음
- `ep3v2/` 새 3편: 새 시작(새 2편 A의 마지막 얼굴에서 이어짐) + 3편 + 새 마무리(아무도 안 뛰고 있었음). `make.py`로 만듦. 새 2편은 A로 확정됨
- `ep4/` 4편(66초, 마무리 포함): `cut.py` → `node intime/render.js ep4 video ...` → `audio.py`. 3편 마지막 화면에서 바로 이어지고 누명으로 끝남. 부자 동네, 카드 방, 테라스, 밤바다, 물속, 경찰은 `src/rich.js`
- `ep5/`: 5편 "천 년이 두 시간 됨". 누명 → 추격 → 시간을 털림 → 실비아 첫 달리기 → 전당포 → "뛰었대" → 아빠에게 전화. "백만 년 가진 아빠가 / 딸 구하는 데 천 년을 쓸까?"로 끝남. 세트는 `src/five.js`
- `ep6/`: 6편 "아빠는 아깝대". 거절 → 실비아가 돌아옴 → 시간 은행 털기 → 다 나눠줌 → 다음 날 값이 네 배 → 빵과 손. "아빠 금고에 백만 년이 있는데 / 딸이 그걸 훔칠 수 있을까?"로 끝남. 세트는 `src/six.js`
- `ep7/`: 7편 "백만 년을 훔침". 정문으로 들어감 → 아빠가 비밀번호를 누름 → 동네에 다 풀어버림 → 다음 날 아무도 출근 안 함 → 혼자 뛰던 경찰. "근데 우리도 하루치를 까먹었는데 / 32초로 둘 다 살 수 있을까?"로 끝남. 세트는 `src/seven.js`
- `ep8/`: 8편(마지막) "안 늦음". 경찰이 못 받은 하루치가 차에 있음 → 실비아 9초 → 3편의 엄마 장면과 같은 구도 → 1초 남기고 손이 닿음 → 더 큰 은행, 끝 → 어두운 방, 엄마 문자. "너는 / 오늘 뭐 했어?"로 끝남

```
export NODE_PATH=$(npm root -g)
python3 intime/ep1/cut.py                             # 목소리와 시간표
node intime/render.js ep1 stills 0.8,2.6 /tmp/st      # 장면 확인
node intime/render.js ep1 cover intime/ep1/cover.png  # 표지
node intime/render.js ep1 video intime/ep1/build/video.mp4
python3 intime/ep1/audio.py intime/ep1/build/mix.wav
ffmpeg -y -i intime/ep1/build/video.mp4 -i intime/ep1/build/mix.wav -af "loudnorm=I=-14:TP=-1.2:LRA=7,aresample=48000" -c:v copy -c:a aac -b:a 192k -ac 2 -movflags +faststart -shortest intime/ep1/intime_ep1.mp4
```
