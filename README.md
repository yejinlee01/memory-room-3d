# The Memory Room

내향인 프로젝트의 개인 공간을 위한 1인칭 3D 탐험 시연입니다. 첨부된 이미지의 침대 언덕, 이불 동굴, 창가, 책상, 천 터널, 서랍을 걸어서 방문할 수 있는 방으로 재구성했습니다.

## 실행

```powershell
cd outputs/memory-room
pnpm.cmd install --store-dir .pnpm-store
pnpm.cmd dev
```

터미널에 표시되는 `http://127.0.0.1:5173/`을 데스크톱 브라우저에서 엽니다. 빌드는 `pnpm.cmd build`, 빌드 결과 확인은 `pnpm.cmd preview`입니다.

서버 없이 열려면 같은 폴더의 **`The-Memory-Room.html`을 더블클릭**하세요. 이 파일은 CSS와 JavaScript가 모두 포함된 독립형 시연입니다. 소스 변경 후에는 `pnpm.cmd build:single`로 다시 만듭니다.

## 조작

시작 버튼을 누르면 마우스 시점이 고정됩니다. WASD로 걷고, E로 가까운 사물을 살펴봅니다. M은 지도, Esc는 일시정지입니다. 지도를 닫거나 기억 카드를 닫은 뒤 화면을 클릭하면 다시 걷습니다. 소리는 기본으로 꺼져 있습니다.

장면은 첨부 이미지를 참고해 Three.js 기하 도형과 재질로 직접 구성했습니다. 원본 이미지는 런타임 자산에 포함하지 않습니다. 개인 방의 탐험 시연이며 계정, 방문자, 토큰, 멀티플레이 기능은 없습니다.
