# Feelog - 감정과 영어를 함께

감정을 기록하고 영어로 표현하는 통합 앱입니다. 단순한 영어 학습 앱이 아닌, 글쓰기를 통한 자기 표현과 감정 기록이 결합된 차별화된 서비스입니다.

## 주요 기능

### 기본 기능

#### 1. 감정 선택 기능
- 앱 진입 시 오늘의 감정을 7가지 중 선택
  - Joy (기쁨) 😊
  - Sadness (슬픔) 😢
  - Anger (분노) 😠
  - Anxiety (불안) 😰
  - Love (사랑) ❤️
  - Calm (평온) 😌
  - Mixed (복합) 😐

#### 2. 영어 글쓰기 기능
- 선택한 감정에 맞는 하루의 주제가 자동 제시
- 영어로 글 작성
- 모르는 단어는 한국어로 입력하면 영어 뜻 제공
- 단어 클릭 시 자동으로 글에 추가
- 주제에 맞는 단어 추천 기능

#### 3. 문장 번역 & 다듬기 기능
- 문장 전체 한국어 번역 확인 가능
- AI가 문장 구조, 표현을 개선하여 리라이팅

#### 4. 캘린더 기록 및 회고 기능
- 작성한 글을 날짜별로 저장
- 이전 글을 돌아보며 감정 변화 확인
- 감정 통계 및 시각화 제공

### 부가 기능

#### 5. 감정 시각화 기능
- 글 속 감정을 AI가 분석 후 이모지로 시각화
- 감정별 통계 및 차트 제공

#### 6. 커뮤니티 & 피드백 기능
- 작성 글을 익명으로 공유
- 다른 사용자들의 글을 비교해보면서 다양한 의견 공유
- 'The Artist of the Week' 시상을 통해 지속적인 글쓰기 참여 유도
- 좋아요 및 댓글 기능

#### 7. 보상 시스템 기능
- 글 작성 시 포인트 지급 (+10 포인트)
- 출석 포인트 지급 (+5 포인트)
- 연속 출석 시 추가 포인트 지급
  - 3일 연속: +10 포인트
  - 7일 연속: +20 포인트
- 커뮤니티 글 공유 시 포인트 지급 (+5 포인트)
- 포인트로 상점에서 아이템 구매 가능
  - 과거의 나에게 편지쓰기 (100 포인트)
  - 테마 변경 (50 포인트)

## 기술 스택

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand (with persistence)
- **Calendar**: react-calendar
- **Icons**: lucide-react
- **Date Handling**: date-fns

## 시작하기

### 설치

```bash
npm install
```

### 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

### 빌드

```bash
npm run build
npm start
```

## 프로젝트 구조

```
feelog/
├── app/                    # Next.js App Router 페이지
│   ├── page.tsx           # 홈 페이지 (감정 선택)
│   ├── write/             # 글쓰기 페이지
│   ├── calendar/          # 캘린더 페이지
│   ├── community/         # 커뮤니티 페이지
│   ├── shop/              # 상점 페이지
│   └── letter/            # 편지쓰기 페이지
├── components/            # 재사용 가능한 컴포넌트
│   ├── EmotionSelection.tsx
│   ├── WritingEditor.tsx
│   ├── WordRecommendation.tsx
│   ├── TranslationPanel.tsx
│   └── EmotionVisualization.tsx
├── store/                 # 상태 관리
│   └── useStore.ts        # Zustand store
├── types/                 # TypeScript 타입 정의
│   └── index.ts
└── utils/                 # 유틸리티 함수
    ├── emotions.ts        # 감정 관련 유틸
    └── ai.ts              # AI 기능 시뮬레이션
```

## 차별점

1. **감정 기록과 영어 학습의 결합**: 단순 영어 학습 앱이 아닌, 글쓰기를 통한 자기 표현과 감정 기록이 결합
2. **AI 단어 추천**: 감정과 주제에 맞는 단어 추천으로 지속적인 글쓰기 가능
3. **감정 흐름 확인**: 글 속 감정이 캘린더에 기록되어 자신의 감정 흐름 확인 가능
4. **게이미피케이션**: 'The Artist of the Week', 포인트 지급을 통해 영어와 글쓰기의 흥미와 성취감 제공

## 향후 개선 사항

- 실제 AI API 연동 (번역, 문장 개선, 감정 분석)
- 사용자 인증 시스템
- 백엔드 서버 구축
- 모바일 앱 버전 개발
- 소셜 로그인 기능
- 더 다양한 테마 및 커스터마이징 옵션

## 라이선스

이 프로젝트는 개인 프로젝트입니다.

