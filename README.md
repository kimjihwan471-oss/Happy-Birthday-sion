# Happy Birthday · 롤링페이퍼

SKYVEIL 사이트와 같은 구성/디자인(네이비·샴페인 톤, Tailwind, 하늘 히어로)으로 만든 생일 롤링페이퍼입니다.

| 파일 | 역할 |
|---|---|
| `index.html`, `app.js` | 메인 페이지 (히어로 · 메시지 작성 · 롤링페이퍼 보드) |
| `styles.css` | 공통 스타일 |
| `config.js` | **Firebase 설정 (여기만 수정)** |
| `assets/hero-sky.jpg` | 히어로 배경 이미지 |

## 사용 방법
1. Firebase 콘솔에서 Firestore를 만들고 웹 앱 설정값을 `config.js`에 붙여넣습니다.
2. 컬렉션 이름은 `birthdayMessages`, 필드는 `name`, `content`, `createdAt` 입니다.
3. Firestore 규칙 예시 (누구나 읽기/작성만 가능, 수정·삭제 불가, 길이 제한):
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
