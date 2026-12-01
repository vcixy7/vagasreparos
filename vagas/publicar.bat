@echo off
title Publicar Vagas de Reparo no Firebase
cd /d "%~dp0"
where node >nul 2>nul || (echo Instale o Node.js LTS em https://nodejs.org e rode de novo. & pause & exit /b 1)
node publicar.js
pause
