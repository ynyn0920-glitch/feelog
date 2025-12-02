# Feelog CLI 설치 스크립트
# 이 스크립트를 실행하면 어디서든 'feelog' 명령어를 사용할 수 있습니다.

Write-Host "Feelog CLI 설치 중..." -ForegroundColor Green
Write-Host ""

$ProjectDir = $PSScriptRoot
$FeelogBat = Join-Path $ProjectDir "feelog.bat"
$FeelogPs1 = Join-Path $ProjectDir "feelog.ps1"

# 사용자 프로필 디렉토리에 bin 폴더 생성
$UserBinDir = Join-Path $env:USERPROFILE "bin"
if (-not (Test-Path $UserBinDir)) {
    New-Item -ItemType Directory -Path $UserBinDir -Force | Out-Null
    Write-Host "✓ bin 디렉토리 생성: $UserBinDir" -ForegroundColor Green
}

# 배치 파일 복사
$TargetBat = Join-Path $UserBinDir "feelog.bat"
Copy-Item $FeelogBat $TargetBat -Force
Write-Host "✓ feelog.bat 복사 완료" -ForegroundColor Green

# PowerShell 스크립트 복사
$TargetPs1 = Join-Path $UserBinDir "feelog.ps1"
Copy-Item $FeelogPs1 $TargetPs1 -Force
Write-Host "✓ feelog.ps1 복사 완료" -ForegroundColor Green

# PATH 환경 변수에 추가
$CurrentPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($CurrentPath -notlike "*$UserBinDir*") {
    [Environment]::SetEnvironmentVariable("Path", "$CurrentPath;$UserBinDir", "User")
    Write-Host "✓ PATH 환경 변수에 추가 완료" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  새 터미널을 열거나 다음 명령어를 실행하세요:" -ForegroundColor Yellow
    Write-Host "   `$env:Path = [System.Environment]::GetEnvironmentVariable('Path','User')" -ForegroundColor Cyan
} else {
    Write-Host "✓ PATH에 이미 추가되어 있습니다" -ForegroundColor Green
}

Write-Host ""
Write-Host "설치 완료! 이제 어디서든 'feelog' 명령어를 사용할 수 있습니다." -ForegroundColor Green
Write-Host ""
Write-Host "사용 예시:" -ForegroundColor Yellow
Write-Host "  feelog          - 프로젝트 디렉토리로 이동"
Write-Host "  feelog dev      - 개발 서버 시작"
Write-Host "  feelog build    - 프로젝트 빌드"
Write-Host "  feelog install  - 의존성 설치"
Write-Host ""



