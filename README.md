# Happy Birthday · 롤링페이퍼

바다 배경(하늘 없이 화면 전체가 바다)을 유지하고, SKYVEIL 사이트의 파일 구성(index / styles / app / config + PWA)으로 정리한 버전입니다.

| 파일 | 역할 |
|---|---|
| `index.html` | 페이지 구조 (입장 화면 · 작성 폼 · 보드) |
| `styles.css` | 스타일 |
| `app.js` | 바다 애니메이션 + 롤링페이퍼 로직 (Firestore) |
| `config.js` | **Firebase 설정 (여기만 수정)** |
| `manifest.json`, `icon.svg`, `icons/` | 홈 화면 추가(PWA)용 |

## 사용 방법
1. Firebase 콘솔에서 Firestore를 만들고 웹 앱 설정값을 `config.js`에 붙여넣습니다.
2. 컬렉션 `birthdayMessages`, 필드 `name`, `content`, `createdAt`.
3. Firestore 규칙 예시 (읽기/작성만 허용, 수정·삭제 불가, 길이 제한):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /birthdayMessages/{id} {
      allow read: if true;
      allow create: if request.resource.data.name is string
                    && request.resource.data.name.size() <= 20
                    && request.resource.data.content is string
                    && request.resource.data.content.size() <= 300;
      allow update, delete: if false;
    }
  }
}
```
4. 로컬 실행: `npx serve .` 또는 `python -m http.server 8080`
