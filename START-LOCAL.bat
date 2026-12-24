@echo off
cd /d "%~dp0"
if not exist .env (
  echo Chua co file .env. Hay copy .env.example thanh .env va dan OpenAI API key vao.
  pause
  exit /b 1
)
for /f "usebackq tokens=1,* delims==" %%A in (".env") do if "%%A"=="OPENAI_API_KEY" set "OPENAI_API_KEY=%%B"
for /f "usebackq tokens=1,* delims==" %%A in (".env") do if "%%A"=="OPENAI_MODEL" set "OPENAI_MODEL=%%B"
for /f "usebackq tokens=1,* delims==" %%A in (".env") do if "%%A"=="PORT" set "PORT=%%B"
where node >nul 2>nul || (echo Can cai Node.js 20 tro len & pause & exit /b 1)
node server.mjs
pause
