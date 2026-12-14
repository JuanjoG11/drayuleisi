@echo off
title Odonto Oral - Servidor Local
echo.
echo  🦷  Iniciando Odonto Oral...
echo.
start http://localhost:3000
start http://localhost:3000/agenda/
node "%~dp0server.js"
pause
