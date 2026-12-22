# 열네 벌의 옷

자주 쓰이는 웹 디자인 스타일 14가지를 조사해, 스타일마다 실제로 쓸 수 있는 가상 브랜드 사이트를 하나씩 만들었습니다. 디자인과 인터랙션을 참고할 때 쓰세요. Claude Opus 5.6의 성능을 시험해 보려고 시작했습니다.

**보기: https://dominic-dk.github.io/fourteen-styles/**

| 스타일 | 사이트 | 만져 볼 것 |
| --- | --- | --- |
| 스위스 타이포그래피 | [Raster](https://dominic-dk.github.io/fourteen-styles/sites/swiss/), 포스터 전시 | 문장과 각도를 바꿔 포스터 짜기 |
| 미니멀 럭셔리 | [Ondo](https://dominic-dk.github.io/fourteen-styles/sites/minimal/), 조명 가게 | 스위치와 색온도 다이얼로 방의 빛 바꾸기 |
| 에디토리얼 | [사이](https://dominic-dk.github.io/fourteen-styles/sites/editorial/), 잡지 | 물때를 밀어 보며 읽는 긴 글 |
| 다크 그라디언트 | [Relay](https://dominic-dk.github.io/fourteen-styles/sites/saas/), 장애 대응 서비스 | 장애를 일으키고 고쳐 보는 시연 |
| 벤토 그리드 | [하루](https://dominic-dk.github.io/fourteen-styles/sites/bento/), 하루 일과 판 | 타일의 자리와 크기 바꾸기 |
| 글래스모피즘 | [Cumulus](https://dominic-dk.github.io/fourteen-styles/sites/glass/), 날씨 | 시간 손잡이로 하늘 바꾸기 |
| 네오브루탈리즘 | [난리책방](https://dominic-dk.github.io/fourteen-styles/sites/brutal/), 헌책방 | 책 던지기, 책값 흥정 |
| 클레이 3D | [몽글](https://dominic-dk.github.io/fourteen-styles/sites/clay/), 아이들 수 놀이 | 곰에게 과일 세어 주기 |
| 스큐어모픽 | [TAPE-4](https://dominic-dk.github.io/fourteen-styles/sites/skeuo/), 리듬 머신 | 소리 나는 손잡이와 카세트 |
| Y2K 크롬 | [CHROMA](https://dominic-dk.github.io/fourteen-styles/sites/y2k/), 음반사 | 손을 따라 갈라지는 액체 금속 |
| 바이오필릭 | [숲결](https://dominic-dk.github.io/fourteen-styles/sites/organic/), 유리온실 | 손잡이로 넘기는 사계절 |
| SF HUD | [ABYSS](https://dominic-dk.github.io/fourteen-styles/sites/hud/), 심해 관측 콘솔 | 수심에 따라 달라지는 압력과 빛 |
| 맥시멀리즘 콜라주 | [왁자](https://dominic-dk.github.io/fourteen-styles/sites/maxi/), 골목 축제 | 포스터 조각 옮기기, 내 일정표 만들기 |
| 몰입형 3D | [Helio](https://dominic-dk.github.io/fourteen-styles/sites/immersive/), 태양계 여행 | 스크롤로 행성 사이 건너기 |

## 어떻게 골랐나

웹 디자인 흐름을 정리한 영어 글 10편에서 스타일별 언급 수를 세고, Google 이미지와 Pinterest에서 되풀이되는 모습을 눈으로 살폈습니다. 실제 웹사이트의 사용량 통계가 아니라 표본이 작은 조사입니다. 스타일별 기록과 한계는 [조사 페이지](https://dominic-dk.github.io/fourteen-styles/research/)에 적었습니다.

## 어떻게 만들었나

빌드 도구 없이 HTML, CSS, JavaScript로 만들었습니다. Helio에만 three.js를 씁니다. 설계와 코드는 Claude Opus 5.6이 맡았습니다. 사진 같은 그림은 Gemini로 생성했고, 리뷰와 문구 다듬기에도 Gemini를 썼습니다. 브랜드, 상품, 공연은 모두 지어낸 것입니다.

## 내려받아 보기

```bash
npm install
npm start        # 주소가 터미널에 나옵니다
npm run verify   # 14개 사이트의 핵심 동작을 데스크톱과 모바일 크기에서 확인 (Playwright Chromium 필요)
```

Chrome에서만 확인했습니다. Safari, Firefox, 실제 휴대폰에서는 다르게 보일 수 있습니다.

## 라이선스

코드는 MIT입니다. three.js는 MIT이고 전문은 `vendor/three-LICENSE`에 있습니다. 글꼴은 Google Fonts에서 불러오며 각 글꼴의 라이선스를 따릅니다.
