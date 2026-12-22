; The Windows installer. desktop/build.py passes VERSION, STAGE, ICON and OUT.
; Installs for the current user only, so Windows never asks for an administrator.
; Player progress lives in %LOCALAPPDATA%\Akrobacjum\YATD and is never moved.
Target amd64-unicode
SetCompressor /SOLID lzma
!include MUI2.nsh
!include LogicLib.nsh
!include WinVer.nsh
!include x64.nsh

!define NAME "Gloomheart"
!define TITLE "Gloomheart: Dungeon Roguelike"
!define EXE "Gloomheart.exe"
!define MUTEX "Local\Akrobacjum.YATD"
!define UNINSTALL "Software\Microsoft\Windows\CurrentVersion\Uninstall\Gloomheart"
!define WEBVIEW "Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"

Name "${TITLE}"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\${NAME}"
InstallDirRegKey HKCU "${UNINSTALL}" "InstallLocation"
RequestExecutionLevel user
BrandingText "Akrobacjum"
ShowInstDetails nevershow
ShowUninstDetails nevershow
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${TITLE}"
VIAddVersionKey "FileDescription" "${TITLE}"
VIAddVersionKey "CompanyName" "Akrobacjum"
VIAddVersionKey "LegalCopyright" "Akrobacjum"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"

!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${SIDE}"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "${SIDE}"
!define MUI_WELCOMEPAGE_TEXT "$(Hello)"
!define MUI_ABORTWARNING
!define MUI_COMPONENTSPAGE_NODESC
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "$(RunNow)"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Polish"

LangString Hello ${LANG_ENGLISH} "The installer puts the game on this computer, only for your Windows account. It does not need an administrator.$\r$\n$\r$\nIf you played an earlier version, your progress stays."
LangString Hello ${LANG_POLISH} "Instalator doda grę do tego komputera, tylko dla Twojego konta Windows. Nie potrzebuje uprawnień administratora.$\r$\n$\r$\nJeśli masz starszą wersję, Twoje postępy zostaną."
LangString RunNow ${LANG_ENGLISH} "Play now"
LangString RunNow ${LANG_POLISH} "Zagraj teraz"
LangString Files ${LANG_ENGLISH} "The game (required)"
LangString Files ${LANG_POLISH} "Gra (wymagane)"
LangString Desktop ${LANG_ENGLISH} "Desktop shortcut"
LangString Desktop ${LANG_POLISH} "Skrót na pulpicie"
LangString Close ${LANG_ENGLISH} "The game is running. Close it and choose Retry."
LangString Close ${LANG_POLISH} "Gra jest uruchomiona. Zamknij ją i wybierz Ponów próbę."
LangString Old ${LANG_ENGLISH} "The game needs 64-bit Windows 10 or 11."
LangString Old ${LANG_POLISH} "Gra wymaga 64-bitowego systemu Windows 10 lub 11."
LangString Net ${LANG_ENGLISH} "The game needs .NET Framework 4.8. Open the Microsoft download page?"
LangString Net ${LANG_POLISH} "Gra wymaga .NET Framework 4.8. Otworzyć stronę pobierania Microsoft?"
LangString Web ${LANG_ENGLISH} "The game needs Microsoft Edge WebView2 Runtime, which is missing on this computer. Open the Microsoft download?"
LangString Web ${LANG_POLISH} "Gra wymaga składnika Microsoft Edge WebView2 Runtime, którego brakuje na tym komputerze. Otworzyć plik do pobrania z Microsoft?"
LangString Broken ${LANG_ENGLISH} "Could not replace the game files. Close the game and run the installer again."
LangString Broken ${LANG_POLISH} "Nie udało się podmienić plików gry. Zamknij grę i uruchom instalator ponownie."
LangString Saves ${LANG_ENGLISH} "Also delete your saved progress and settings from this computer? This cannot be undone.$\n$\nChoose No to keep them for a later installation."
LangString Saves ${LANG_POLISH} "Usunąć też zapisane postępy i ustawienia z tego komputera? Tego nie da się cofnąć.$\n$\nWybierz Nie, aby zostawić je na później."

; The game holds a named mutex for as long as it runs.
!macro WaitForGame un
Function ${un}WaitForGame
  again:
  System::Call 'kernel32::OpenMutexW(i 0x100000, i 0, w "${MUTEX}") p .r0'
  ${If} $0 P<> 0
    System::Call 'kernel32::CloseHandle(p r0)'
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(Close)" /SD IDCANCEL IDRETRY again
    Abort
  ${EndIf}
FunctionEnd
!macroend
!insertmacro WaitForGame ""
!insertmacro WaitForGame "un."

Function .onInit
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_OK|MB_ICONSTOP "$(Old)" /SD IDOK
    Abort
  ${EndIf}
  Call WaitForGame
FunctionEnd

Section "$(Files)"
  SectionIn RO
  ; Only this installer's own files are replaced. A folder chosen by hand may hold others.
  ClearErrors
  SetOutPath "$INSTDIR"
  File /r "${STAGE}/*"
  ${If} ${Errors}
    MessageBox MB_OK|MB_ICONSTOP "$(Broken)" /SD IDOK
    Abort
  ${EndIf}
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\${NAME}.lnk" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UNINSTALL}" "DisplayName" "${TITLE}"
  WriteRegStr HKCU "${UNINSTALL}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINSTALL}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UNINSTALL}" "Publisher" "Akrobacjum"
  WriteRegStr HKCU "${UNINSTALL}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTALL}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${UNINSTALL}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${UNINSTALL}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTALL}" "NoRepair" 1
  SectionGetSize 0 $0
  WriteRegDWORD HKCU "${UNINSTALL}" "EstimatedSize" $0

  SetRegView 64
  ReadRegDWORD $0 HKLM "SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full" "Release"
  ${If} $0 < 528040
    MessageBox MB_YESNO|MB_ICONINFORMATION "$(Net)" /SD IDNO IDNO +2
    ExecShell "open" "https://dotnet.microsoft.com/download/dotnet-framework/net48"
  ${EndIf}
  SetRegView 32
  ReadRegStr $0 HKLM "SOFTWARE\${WEBVIEW}" "pv"
  SetRegView 64
  ${If} $0 == ""
  ${OrIf} $0 == "0.0.0.0"
    ReadRegStr $0 HKCU "Software\${WEBVIEW}" "pv"
  ${EndIf}
  ${If} $0 == ""
  ${OrIf} $0 == "0.0.0.0"
    MessageBox MB_YESNO|MB_ICONINFORMATION "$(Web)" /SD IDNO IDNO +2
    ExecShell "open" "https://go.microsoft.com/fwlink/p/?LinkId=2124703"
  ${EndIf}
SectionEnd

Section "$(Desktop)"
  CreateShortcut "$DESKTOP\${NAME}.lnk" "$INSTDIR\${EXE}"
SectionEnd

Function un.onInit
  Call un.WaitForGame
FunctionEnd

Section "Uninstall"
  Delete "$SMPROGRAMS\${NAME}.lnk"
  Delete "$DESKTOP\${NAME}.lnk"
  ; REMOVE is the exact list of packaged files, never a recursive wildcard.
  !include "${REMOVE}"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${UNINSTALL}"
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "$(Saves)" /SD IDNO IDNO +3
  RMDir /r "$LOCALAPPDATA\Akrobacjum\YATD"
  RMDir "$LOCALAPPDATA\Akrobacjum"
SectionEnd
