@echo off
setlocal enabledelayedexpansion

echo.
echo  PhotoRH — Lancement en mode developpement
echo  ==========================================
echo.

:: Verification Node.js
where node >nul 2>&1
if errorlevel 1 (
    echo  [ERREUR] Node.js non trouve. Telecharger : https://nodejs.org
    pause
    exit /b 1
)

:: Verification Rust / Cargo
where cargo >nul 2>&1
if errorlevel 1 (
    echo  [ERREUR] Cargo non trouve. Installer Rust : https://rustup.rs
    pause
    exit /b 1
)

:: Verification Tauri CLI
call npm list @tauri-apps/cli --depth=0 >nul 2>&1
if errorlevel 1 (
    echo  [INFO] Installation des dependances npm...
    call npm install
    if errorlevel 1 (
        echo  [ERREUR] npm install a echoue.
        pause
        exit /b 1
    )
) else (
    echo  [OK] Dependances npm presentes.
)

echo.
echo  [INFO] Demarrage de PhotoRH (Tauri dev)...
echo  Fermer cette fenetre pour quitter l'application.
echo.

call npm run dev

if errorlevel 1 (
    echo.
    echo  [ERREUR] L'application s'est arretee avec une erreur.
    pause
)
