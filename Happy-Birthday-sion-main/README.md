# Happy Birthday · 롤링페이퍼

바다 배경(하늘 없이 화면 전체가 바다)을 유지하고, SKYVEIL 사이트의 파일 구성(index / styles / app / config + PWA)으로 정리한 버전입니다.

| 파일 | 역할 |
|---|---|
| `index.html` | 페이지 구조 (입장 화면 · 작성 폼 · 보드) |
| `styles.css` | 스타일 |
| `app.js` | 바다 애니메이션 + 롤링페이퍼 로직 (Firestore) |
| `config.js` | **Firebase 설정 (여기만 수정)** |
| `manifest.json`, `icon.svg`, `icons/` | 홈 화면 추가(PWA)용 |

## 설정 (한 번만)
1. Firebase 콘솔 > Authentication > 로그인 방법에서 **익명**과 **이메일/비밀번호**를 켭니다.
2. Authentication > 사용자에서 관리자 계정(이메일/비밀번호)을 직접 추가합니다.
3. `config.js`에 웹 앱 설정값과 `adminEmail`(위 관리자 이메일)을 넣습니다.
4. Firestore > 규칙에 `firestore.rules` 내용을 붙여넣고, 안의 이메일도 같은 값으로 바꿔 게시합니다.
5. 로컬 실행: `npx serve .`

## 동작
- 링크를 받은 누구나 익명으로 작성할 수 있고, 자기가 쓴 메시지만 읽을 수 있습니다(서버 규칙으로 차단).
- 페이지 하단의 "관리자"로 로그인하면 모든 메시지가 보입니다.
