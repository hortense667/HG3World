@echo off
chcp 65001 >nul
cd /d "%~dp0"
rem HG3 World / HG3ワールド: start the engine (HG3 Evolve) and open the browser
if exist "hg3evolve\hg3evolve.exe" goto run
echo Downloading HG3 Evolve (first time only) / HG3 Evolve をダウンロードします（初回だけ）...
curl -fL -o "%TEMP%\hg3evolve-windows-x64.zip" https://github.com/hortense667/HG3Evolve/releases/latest/download/hg3evolve-windows-x64.zip
if errorlevel 1 goto failed
tar -xf "%TEMP%\hg3evolve-windows-x64.zip" -C "%~dp0."
del "%TEMP%\hg3evolve-windows-x64.zip"
if not exist "hg3evolve\hg3evolve.exe" goto failed
:run
start "" cmd /c "timeout /t 2 >nul & start http://localhost:3939/"
"hg3evolve\hg3evolve.exe" serve -c "%~dp0."
pause
goto :eof
:failed
echo Could not download. Get hg3evolve-windows-x64.zip from https://github.com/hortense667/HG3Evolve/releases and unzip it here.
echo ダウンロードできませんでした。上の URL から zip を入手して、このフォルダーに展開してください。
pause
