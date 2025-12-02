# Feelog CLI 스크립트
param(
    [Parameter(Position=0)]
    [string]$Command = ""
)

$ProjectDir = $PSScriptRoot
Set-Location $ProjectDir

if ($Command -eq "") {
    Write-Host "Feelog 프로젝트 디렉토리로 이동했습니다." -ForegroundColor Green
    Write-Host ""
    Write-Host "사용 가능한 명령어:" -ForegroundColor Yellow
    Write-Host "  feelog dev     - 개발 서버 시작"
    Write-Host "  feelog build   - 프로젝트 빌드"
    Write-Host "  feelog start   - 프로덕션 서버 시작"
    Write-Host "  feelog install - 의존성 설치"
    Write-Host ""
    return
}

switch ($Command) {
    "dev" {
        Write-Host "Feelog 개발 서버를 시작합니다..." -ForegroundColor Green
        npm run dev
    }
    "build" {
        Write-Host "Feelog 프로젝트를 빌드합니다..." -ForegroundColor Green
        npm run build
    }
    "start" {
        Write-Host "Feelog 프로덕션 서버를 시작합니다..." -ForegroundColor Green
        npm start
    }
    "install" {
        Write-Host "Feelog 의존성을 설치합니다..." -ForegroundColor Green
        npm install
    }
    default {
        Write-Host "알 수 없는 명령어: $Command" -ForegroundColor Red
        Write-Host "사용 가능한 명령어: dev, build, start, install" -ForegroundColor Yellow
    }
}



