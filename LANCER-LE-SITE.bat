@echo off
chcp 65001 >nul
title NEXUS 0646
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js n'est pas installe : ouverture de l'apercu sans installation.
  echo Pour la vraie version, installez Node.js 22 ou plus : https://nodejs.org
  start "" "%~dp0preview\index.html"
  pause
  exit /b
)

if not exist node_modules (
  echo Installation des dependances, une seule fois...
  call npm install
  if errorlevel 1 (
    echo L'installation a echoue : ouverture de l'apercu sans installation.
    start "" "%~dp0preview\index.html"
    pause
    exit /b
  )
)

echo Le musee ouvre sur http://localhost:5173  (fermez cette fenetre pour l'arreter)
start "" http://localhost:5173
call npm run dev
