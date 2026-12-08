# WebRTC 1:1 화상통화 데모

## 파일 구성 (역할이 서로 다름!)

| 파일 | 실행 위치 | 역할 |
|---|---|---|
| `server.js` | **터미널 (Node.js)** | 시그널링 서버. offer/answer/ICE candidate 중계 |
| `webrtc-client.js` | **브라우저** | 카메라 접근, RTCPeerConnection 관리 |
| `index.html` | **브라우저** | 화면 UI, 위 두 파일을 연결 |
| `package.json` | **터미널** | `ws` 패키지 의존성 정의 |

`server.js`는 절대 브라우저에서 실행하지 않고, `webrtc-client.js`와 `index.html`은 절대 `node`로 실행하지 않습니다.

## 실행 순서

1. 이 폴더로 이동
   ```bash
   cd webrtc-final
   ```

2. 의존성 설치
   ```bash
   npm install
   ```

3. 시그널링 서버 실행 (터미널에 그대로 켜둔다)
   ```bash
   npm start
   ```
   `시그널링 서버 실행 중: ws://localhost:8080` 이라는 로그가 보이면 성공.

4. **새 터미널 창**을 열고, `index.html`을 정적 서버로 서빙
   ```bash
   npx http-server . -p 5500
   ```
   (파일을 더블클릭해서 바로 열면 `getUserMedia`가 카메라 권한 문제로 막힐 수 있어 로컬 서버 사용을 권장합니다.)

5. 브라우저 탭 두 개(또는 컴퓨터 두 대)에서 `http://localhost:5500` 접속
   - 두 탭 모두 같은 방 이름(예: `room1`) 입력 후 "시작" 클릭
   - 두 번째 탭이 입장하는 순간 자동으로 연결되어 서로의 화면이 보입니다.

## 자주 발생하는 오류

- **`document is not defined`**: `server.js` 파일 안에 클라이언트 코드(`webrtc-client.js` 내용)가 잘못 들어간 경우입니다. `server.js`는 위 표처럼 시그널링 서버 코드만 있어야 합니다.
- **카메라가 안 켜짐**: `http://` 로컬호스트가 아닌 파일(`file://`)로 열었을 때 발생할 수 있습니다. 4번처럼 로컬 서버로 서빙하세요.
- **연결이 안 됨**: `server.js`가 실행 중인지, `webrtc-client.js`의 `SIGNALING_SERVER_URL`이 서버 주소(`ws://localhost:8080`)와 일치하는지 확인하세요.
