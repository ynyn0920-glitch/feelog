# DeepL API CORS 오류 해결 가이드

## 문제 상황
브라우저에서 DeepL API를 직접 호출할 때 "Failed to fetch" 오류가 발생합니다.
이는 **CORS (Cross-Origin Resource Sharing)** 정책 때문입니다.

---

## 해결 방법 1: 로컬 서버 사용 (가장 간단) ⭐ 추천

### 방법 A: Python 사용 (Windows/Mac/Linux 모두 가능)

1. **Python 설치 확인**
   ```bash
   python --version
   # 또는
   python3 --version
   ```

2. **프로젝트 폴더로 이동**
   ```bash
   cd "C:\Users\ynyn0\OneDrive\바탕 화면\Feelog"
   ```

3. **간단한 HTTP 서버 실행**
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Python 2
   python -m SimpleHTTPServer 8000
   ```

4. **브라우저에서 접속**
   ```
   http://localhost:8000/index.html
   ```

### 방법 B: Node.js 사용

1. **http-server 설치**
   ```bash
   npm install -g http-server
   ```

2. **서버 실행**
   ```bash
   http-server -p 8000
   ```

3. **브라우저에서 접속**
   ```
   http://localhost:8000/index.html
   ```

### 방법 C: VS Code Live Server 확장 프로그램

1. VS Code에서 "Live Server" 확장 프로그램 설치
2. `index.html` 파일을 우클릭
3. "Open with Live Server" 선택

---

## 해결 방법 2: CORS 프록시 서버 만들기 (고급)

### 단계별 가이드

#### 1단계: 간단한 Node.js 프록시 서버 만들기

`server.js` 파일 생성:

```javascript
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 정적 파일 제공 (index.html 등)
app.use(express.static('.'));

// DeepL API 프록시 엔드포인트
app.post('/api/translate', async (req, res) => {
    try {
        const { text, source_lang, target_lang } = req.body;
        const DEEPL_API_KEY = 'e63d00cf-02c8-4303-a483-dd4cb42a137e:fx';
        
        const formData = new URLSearchParams();
        formData.append('text', text);
        formData.append('source_lang', source_lang);
        formData.append('target_lang', target_lang);
        
        const response = await fetch('https://api-free.deepl.com/v2/translate', {
            method: 'POST',
            headers: {
                'Authorization': `DeepL-Auth-Key ${DEEPL_API_KEY}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: formData
        });
        
        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
```

#### 2단계: 필요한 패키지 설치

```bash
npm init -y
npm install express cors node-fetch
```

#### 3단계: 서버 실행

```bash
node server.js
```

#### 4단계: index.html 수정

`translateWithDeepL` 함수를 프록시 서버를 사용하도록 수정:

```javascript
async function translateWithDeepL(text, sourceLang, targetLang) {
    try {
        const response = await fetch('http://localhost:3000/api/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                text: text,
                source_lang: sourceLang,
                target_lang: targetLang
            })
        });
        
        if (!response.ok) {
            throw new Error(`Translation failed: ${response.status}`);
        }
        
        const data = await response.json();
        return data.translations[0].text;
    } catch (error) {
        console.error('Translation error:', error);
        return null;
    }
}
```

---

## 해결 방법 3: 브라우저 확장 프로그램 사용 (개발용만)

⚠️ **주의**: 이 방법은 개발 중에만 사용하고, 일반 사용자에게는 권장하지 않습니다.

### Chrome 확장 프로그램
1. "CORS Unblock" 또는 "Allow CORS" 확장 프로그램 설치
2. 확장 프로그램 활성화
3. 페이지 새로고침

---

## 해결 방법 4: Next.js 백엔드 API Route 사용

프로젝트에 Next.js가 있으므로 API Route를 만들 수 있습니다.

### 1단계: API Route 생성

`app/api/translate/route.ts` 파일 생성:

```typescript
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { text, source_lang, target_lang } = await request.json();
        const DEEPL_API_KEY = 'e63d00cf-02c8-4303-a483-dd4cb42a137e:fx';
        
        const formData = new URLSearchParams();
        formData.append('text', text);
        formData.append('source_lang', source_lang);
        formData.append('target_lang', target_lang);
        
        const response = await fetch('https://api-free.deepl.com/v2/translate', {
            method: 'POST',
            headers: {
                'Authorization': `DeepL-Auth-Key ${DEEPL_API_KEY}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: formData
        });
        
        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        return NextResponse.json(
            { error: 'Translation failed' },
            { status: 500 }
        );
    }
}
```

### 2단계: index.html에서 API 호출 수정

```javascript
async function translateWithDeepL(text, sourceLang, targetLang) {
    try {
        const response = await fetch('/api/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                text: text,
                source_lang: sourceLang,
                target_lang: targetLang
            })
        });
        
        if (!response.ok) {
            throw new Error(`Translation failed: ${response.status}`);
        }
        
        const data = await response.json();
        return data.translations[0].text;
    } catch (error) {
        console.error('Translation error:', error);
        return null;
    }
}
```

---

## 추천 순서

1. **가장 간단**: 방법 1 (로컬 서버 사용) - Python이나 Node.js로 간단히 해결
2. **프로덕션**: 방법 2 (프록시 서버) 또는 방법 4 (Next.js API Route)
3. **개발 중**: 방법 3 (브라우저 확장 프로그램)

---

## 현재 상황에서 가장 빠른 해결책

**Python이 설치되어 있다면:**

1. 터미널에서 프로젝트 폴더로 이동
2. `python -m http.server 8000` 실행
3. 브라우저에서 `http://localhost:8000/index.html` 접속

이렇게 하면 CORS 문제 없이 DeepL API를 사용할 수 있습니다!


