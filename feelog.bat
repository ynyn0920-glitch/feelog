@echo off
setlocal

set "PROJECT_DIR=%~dp0"
cd /d "%PROJECT_DIR%"

if "%1"=="" (
    echo Feelog 프로젝트 디렉토리로 이동했습니다.
    echo.
    echo 사용 가능한 명령어:
    echo   feelog dev     - 개발 서버 시작
    echo   feelog build   - 프로젝트 빌드
    echo   feelog start   - 프로덕션 서버 시작
    echo   feelog install - 의존성 설치
    echo.
    cmd /k
    exit /b
)

if "%1"=="dev" (
    echo Feelog 개발 서버를 시작합니다...
    call npm run dev
    exit /b
)

if "%1"=="build" (
    echo Feelog 프로젝트를 빌드합니다...
    call npm run build
    exit /b
)

if "%1"=="start" (
    echo Feelog 프로덕션 서버를 시작합니다...
    call npm start
    exit /b
)

if "%1"=="install" (
    echo Feelog 의존성을 설치합니다...
    call npm install
    exit /b
)

echo 알 수 없는 명령어: %1
echo 사용 가능한 명령어: dev, build, start, install
exit /b



