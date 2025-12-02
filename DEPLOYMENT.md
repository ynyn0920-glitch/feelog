# 배포 가이드

## 배포 시나리오

이 프로젝트는 Next.js를 사용하므로 배포가 매우 간단합니다! 🚀

## 배포 방법

### 1. Vercel 배포 (가장 추천) ⭐

Vercel은 Next.js를 만든 회사이므로 가장 간단합니다.

1. **GitHub에 코드 푸시**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Vercel에 배포**
   - [vercel.com](https://vercel.com) 접속
   - GitHub 계정으로 로그인
   - "New Project" 클릭
   - 저장소 선택
   - "Deploy" 클릭

3. **환경 변수 설정**
   - Vercel 대시보드 → Settings → Environment Variables
   - `DEEPL_API_KEY` 추가 (값: `e63d00cf-02c8-4303-a483-dd4cb42a137e:fx`)
   - "Redeploy" 클릭

**완료!** 자동으로 HTTPS URL이 생성됩니다.

---

### 2. Netlify 배포

1. **GitHub에 코드 푸시** (위와 동일)

2. **Netlify에 배포**
   - [netlify.com](https://netlify.com) 접속
   - GitHub 계정으로 로그인
   - "New site from Git" 클릭
   - 저장소 선택
   - Build settings:
     - Build command: `npm run build`
     - Publish directory: `.next`
   - "Deploy site" 클릭

3. **환경 변수 설정**
   - Site settings → Environment variables
   - `DEEPL_API_KEY` 추가

---

### 3. 자체 서버 배포

```bash
# 1. 서버에 코드 업로드
git clone <your-repo-url>
cd Feelog

# 2. 의존성 설치
npm install

# 3. 환경 변수 설정
echo "DEEPL_API_KEY=e63d00cf-02c8-4303-a483-dd4cb42a137e:fx" > .env.local

# 4. 빌드
npm run build

# 5. 실행
npm start
```

---

## 환경 변수 설정

배포 시 `.env.local` 파일을 만들거나 플랫폼의 환경 변수 설정에서 다음을 추가하세요:

```env
DEEPL_API_KEY=e63d00cf-02c8-4303-a483-dd4cb42a137e:fx
```

**보안 주의**: 실제 배포 시에는 API 키를 환경 변수로 관리하고, 코드에 직접 넣지 마세요!

---

## 배포 후 확인 사항

✅ 번역 기능이 작동하는지 확인
✅ 모든 페이지가 정상적으로 로드되는지 확인
✅ HTTPS로 접속되는지 확인 (Vercel, Netlify는 자동)

---

## 문제 해결

### 번역이 작동하지 않을 때

1. 환경 변수 `DEEPL_API_KEY`가 설정되었는지 확인
2. 브라우저 콘솔에서 오류 확인
3. API Route가 정상 작동하는지 확인: `https://your-domain.com/api/translate`

### CORS 오류가 발생할 때

- Next.js API Route를 사용하면 자동으로 해결됩니다
- `server.js`는 로컬 개발용이므로 배포 시 필요 없습니다

---

## 현재 구조

- ✅ **Next.js API Route** (`app/api/translate/route.ts`): 배포 시 자동으로 서버 기능 포함
- ✅ **프록시 서버** (`server.js`): 로컬 개발용 (배포 시 불필요)
- ✅ **정적 HTML** (`index.html`): 로컬 테스트용 (배포 시 Next.js 페이지 사용)

**결론**: Next.js로 배포하면 모든 것이 자동으로 작동합니다! 🎉






