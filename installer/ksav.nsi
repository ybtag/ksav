; Ksav installer. Build it with installer\build.ps1.
Unicode true
ManifestDPIAware true
ManifestSupportedOS Win10
SetCompressor /SOLID lzma
RequestExecutionLevel user

!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Ksav"
Name "Ksav"
OutFile "..\dist\Ksav-Setup-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\Ksav"
InstallDirRegKey HKCU "Software\Ksav" "InstallDir"
BrandingText "Ksav ${VERSION}"
!ifdef SIGN
  !uninstfinalize 'pwsh -NoProfile -File sign.ps1 "%1"' = 0
  !finalize 'pwsh -NoProfile -File sign.ps1 "%1"' = 0
!endif
ShowInstDetails nevershow
ShowUninstDetails nevershow

VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=0 "ProductName" "Ksav"
VIAddVersionKey /LANG=0 "FileDescription" "Ksav Setup"
VIAddVersionKey /LANG=0 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=0 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=0 "LegalCopyright" "Ksav"

!include MUI2.nsh
!include x64.nsh
!include WinVer.nsh
!include FileFunc.nsh

!define MUI_ICON "..\src\app.ico"
!define MUI_UNICON "..\src\app.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEFINISHPAGE_BITMAP "side.bmp"
!define MUI_WELCOMEFINISHPAGE_BITMAP_STRETCH AspectFitHeight
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "side.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP_STRETCH AspectFitHeight
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "header.bmp"
!define MUI_HEADERIMAGE_BITMAP_RTL "header-rtl.bmp"
!define MUI_HEADERIMAGE_BITMAP_STRETCH AspectFitHeight
!define MUI_HEADERIMAGE_BITMAP_RTL_STRETCH AspectFitHeight
!define MUI_LANGDLL_REGISTRY_ROOT HKCU
!define MUI_LANGDLL_REGISTRY_KEY "Software\Ksav"
!define MUI_LANGDLL_REGISTRY_VALUENAME "InstallerLanguage"
!define MUI_LANGDLL_ALLLANGUAGES

!define MUI_WELCOMEPAGE_TITLE "$(WelcomeTitle)"
!define MUI_WELCOMEPAGE_TEXT "$(WelcomeText)"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "$(FinishTitle)"
!define MUI_FINISHPAGE_TEXT "$(FinishText)"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Ksav.exe"
!define MUI_FINISHPAGE_RUN_TEXT "$(RunText)"
!define MUI_FINISHPAGE_SHOWREADME ""
!define MUI_FINISHPAGE_SHOWREADME_TEXT "$(DesktopText)"
!define MUI_FINISHPAGE_SHOWREADME_FUNCTION DesktopShortcut
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Hebrew"
!insertmacro MUI_RESERVEFILE_LANGDLL

LangString WelcomeTitle ${LANG_ENGLISH} "Welcome to Ksav"
LangString WelcomeTitle ${LANG_HEBREW} "ברוכים הבאים לכתב"
LangString WelcomeText ${LANG_ENGLISH} "Learn to type in English and Lashon Hakodesh.$\r$\n$\r$\nKsav will be installed for your Windows account only, so no administrator password is needed. Any progress you have already made is kept.$\r$\n$\r$\nClick Next to continue."
LangString WelcomeText ${LANG_HEBREW} "לימוד הקלדה באנגלית ובלשון הקודש.$\r$\n$\r$\nההתקנה היא לחשבון שלך בלבד, ואין צורך בסיסמת מנהל. ההתקדמות הקיימת נשמרת.$\r$\n$\r$\nיש ללחוץ על הבא להמשך."
LangString FinishTitle ${LANG_ENGLISH} "Ksav is ready"
LangString FinishTitle ${LANG_HEBREW} "ההתקנה הושלמה"
LangString FinishText ${LANG_ENGLISH} "Ksav has been installed. You can open it from the Start menu at any time."
LangString FinishText ${LANG_HEBREW} "התוכנה הותקנה. אפשר לפתוח אותה בכל עת מתפריט התחל."
LangString RunText ${LANG_ENGLISH} "Open Ksav now"
LangString RunText ${LANG_HEBREW} "לפתוח עכשיו"
LangString DesktopText ${LANG_ENGLISH} "Add a shortcut to the desktop"
LangString DesktopText ${LANG_HEBREW} "קיצור דרך בשולחן העבודה"
LangString Running ${LANG_ENGLISH} "Ksav is open. Please close it, then click Retry."
LangString Running ${LANG_HEBREW} "התוכנה פתוחה. יש לסגור אותה וללחוץ על נסה שוב."
LangString BadWindows ${LANG_ENGLISH} "Ksav needs a 64-bit version of Windows 10 or 11."
LangString BadWindows ${LANG_HEBREW} "נדרש Windows 10 או 11 בגרסת 64 סיביות."
LangString NoWebView ${LANG_ENGLISH} "Ksav needs the Microsoft Edge WebView2 Runtime, which was not found on this computer. It can be downloaded free from Microsoft.$\r$\n$\r$\nInstall Ksav anyway?"
LangString NoWebView ${LANG_HEBREW} "נדרש רכיב Microsoft Edge WebView2, ולא נמצא במחשב זה. אפשר להוריד אותו בחינם מאתר Microsoft.$\r$\n$\r$\nלהתקין בכל זאת?"
LangString RemoveData ${LANG_ENGLISH} "Also delete everyone's typing progress on this account?$\r$\n$\r$\nChoose No to keep it in case you install Ksav again. Deleting cannot be undone."
LangString RemoveData ${LANG_HEBREW} "למחוק גם את כל ההתקדמות?$\r$\n$\r$\nאם תיבחר האפשרות לא, היא תישמר להתקנה הבאה. אי אפשר לשחזר אחרי מחיקה."

; The running app holds a named mutex.
!macro WaitForClose
  check:
  System::Call 'kernel32::OpenMutexW(i 0x100000, i 0, w "Ksav.TypingTutor") p .R0'
  ${If} $R0 P<> 0
    System::Call 'kernel32::CloseHandle(p R0)'
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(Running)" /SD IDCANCEL IDRETRY check
    SetErrorLevel 2
    Quit
  ${EndIf}
!macroend

Function .onInit
  !insertmacro MUI_LANGDLL_DISPLAY
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_OK|MB_ICONSTOP "$(BadWindows)" /SD IDOK
    SetErrorLevel 3
    Quit
  ${EndIf}
  ReadRegStr $0 HKLM "SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  ${If} $0 == ""
    ReadRegStr $0 HKCU "Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  ${EndIf}
  ${If} $0 == ""
  ${OrIf} $0 == "0.0.0.0"
    MessageBox MB_YESNO|MB_ICONEXCLAMATION "$(NoWebView)" /SD IDYES IDYES +2
    Quit
  ${EndIf}
FunctionEnd

Function DesktopShortcut
  CreateShortcut "$DESKTOP\Ksav.lnk" "$INSTDIR\Ksav.exe"
FunctionEnd

Section "Ksav"
  !insertmacro WaitForClose
  SetOutPath "$INSTDIR"
  File "..\dist\Ksav.exe"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\Ksav.lnk" "$INSTDIR\Ksav.exe"
  WriteRegStr HKCU "Software\Ksav" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${KEY}" "DisplayName" "Ksav"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Ksav.exe"
  WriteRegStr HKCU "${KEY}" "Publisher" "Ksav"
  WriteRegStr HKCU "${KEY}" "Comments" "Learn to type in English and Lashon Hakodesh"
  WriteRegStr HKCU "${KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${KEY}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/M=Ksav.exe /S=0K /G=0" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${KEY}" "EstimatedSize" "$0"
SectionEnd

Function un.onInit
  !insertmacro MUI_UNGETLANGUAGE
FunctionEnd

Section "Uninstall"
  !insertmacro WaitForClose
  ; Remove only our own files, in case the folder holds others.
  Delete "$INSTDIR\Ksav.exe"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Ksav.lnk"
  Delete "$DESKTOP\Ksav.lnk"
  DeleteRegKey HKCU "${KEY}"
  DeleteRegKey HKCU "Software\Ksav"
  IfFileExists "$LOCALAPPDATA\Ksav\progress.json" 0 done
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "$(RemoveData)" /SD IDNO IDNO done
  RMDir /r "$LOCALAPPDATA\Ksav"
  done:
SectionEnd
