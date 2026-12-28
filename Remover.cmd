@echo off
title Sinuosa
if not exist "%~dp0instala.ps1" (
  echo Extraia o zip inteiro para uma pasta e abra este arquivo de novo.
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0instala.ps1" -Remover
echo.
pause
