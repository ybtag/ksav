; Ksav installer. Build it with installer\build.ps1.
Unicode true
ManifestDPIAware true
XPStyle on
ManifestSupportedOS Win10
SetCompressor /SOLID lzma
RequestExecutionLevel user

!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Ksav"
Name "Ksav"
OutFile "..\dist\Ksav-Setup-${VERSION}.exe"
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
!include nsDialogs.nsh

Var AllUsers
Var FixedMode
Var Elevated
Var DirGiven
Var RadioAll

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
!define MUI_PAGE_CUSTOMFUNCTION_PRE SkipIfElevated
!insertmacro MUI_PAGE_WELCOME
Page custom ModePage ModeLeave
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "$(FinishTitle)"
!define MUI_FINISHPAGE_TEXT "$(FinishText)"
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION LaunchApp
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
LangString WelcomeText ${LANG_ENGLISH} "Learn to type in English and Lashon Hakodesh.$\r$\n$\r$\nAny progress you have already made is kept.$\r$\n$\r$\nClick Next to continue."
LangString WelcomeText ${LANG_HEBREW} "לימוד הקלדה באנגלית ובלשון הקודש.$\r$\n$\r$\nההתקדמות הקיימת נשמרת.$\r$\n$\r$\nיש ללחוץ על הבא להמשך."
LangString ModeTitle ${LANG_ENGLISH} "Who will use Ksav?"
LangString ModeTitle ${LANG_HEBREW} "מי ישתמש בכתב?"
LangString ModeSub ${LANG_ENGLISH} "Choose who to install Ksav for."
LangString ModeSub ${LANG_HEBREW} "יש לבחור עבור מי להתקין."
LangString ModeMe ${LANG_ENGLISH} "Only me"
LangString ModeMe ${LANG_HEBREW} "רק אני"
LangString ModeMeInfo ${LANG_ENGLISH} "Installs for your Windows account. No administrator permission needed."
LangString ModeMeInfo ${LANG_HEBREW} "התקנה לחשבון שלך בלבד. אין צורך בהרשאת מנהל."
LangString ModeAll ${LANG_ENGLISH} "Everyone who uses this computer"
LangString ModeAll ${LANG_HEBREW} "כל המשתמשים במחשב"
LangString ModeAllInfo ${LANG_ENGLISH} "Installs in Program Files. Each person keeps their own progress. Needs administrator permission."
LangString ModeAllInfo ${LANG_HEBREW} "התקנה בתיקיית Program Files. לכל משתמש ההתקדמות שלו. נדרשת הרשאת מנהל."
LangString NeedAdmin ${LANG_ENGLISH} "Installing for everyone needs administrator permission. To install without it, choose Only me."
LangString NeedAdmin ${LANG_HEBREW} "התקנה לכל המשתמשים דורשת הרשאת מנהל. כדי להתקין בלעדיה יש לבחור רק אני."
LangString AlsoAllUsers ${LANG_ENGLISH} "Ksav is already installed for everyone on this computer. Install a separate copy just for you?"
LangString AlsoAllUsers ${LANG_HEBREW} "כתב כבר מותקן לכל המשתמשים במחשב. להתקין עותק נפרד רק עבורך?"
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

Function IsAdmin
  System::Call 'shell32::IsUserAnAdmin() i .s'
FunctionEnd

; Sets the folders, registry and shortcuts for the chosen mode.
Function ApplyMode
  ${If} $AllUsers == 1
    SetShellVarContext all
    ReadRegStr $0 HKLM "Software\Ksav" "InstallDir"
    StrCmp $0 "" 0 +2
    StrCpy $0 "$PROGRAMFILES64\Ksav"
  ${Else}
    SetShellVarContext current
    ReadRegStr $0 HKCU "Software\Ksav" "InstallDir"
    StrCmp $0 "" 0 +2
    StrCpy $0 "$LOCALAPPDATA\Programs\Ksav"
  ${EndIf}
  ${If} $DirGiven != 1
    StrCpy $INSTDIR $0
  ${EndIf}
FunctionEnd

Function .onInit
  SetRegView 64
  ${GetParameters} $R9
  ${If} $INSTDIR != ""
    StrCpy $DirGiven 1
  ${EndIf}
  ClearErrors
  ${GetOptions} $R9 "/ALLUSERS" $0
  ${IfNot} ${Errors}
    StrCpy $AllUsers 1
    StrCpy $FixedMode 1
  ${EndIf}
  ClearErrors
  ${GetOptions} $R9 "/ELEVATED" $0
  ${IfNot} ${Errors}
    StrCpy $Elevated 1
  ${EndIf}
  ClearErrors
  ${GetOptions} $R9 "/LANG=" $0
  ${If} ${Errors}
    !insertmacro MUI_LANGDLL_DISPLAY
  ${Else}
    StrCpy $LANGUAGE $0
  ${EndIf}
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
  ; An earlier install for everyone, and none for this account: update that one.
  ${If} $FixedMode != 1
    ReadRegStr $0 HKLM "Software\Ksav" "InstallDir"
    ReadRegStr $1 HKCU "Software\Ksav" "InstallDir"
    ${If} $0 != ""
    ${AndIf} $1 == ""
      StrCpy $AllUsers 1
    ${EndIf}
  ${EndIf}
  ; Installing for everyone from the command line: start again with administrator rights.
  Call IsAdmin
  Pop $0
  ${If} $FixedMode == 1
  ${AndIf} $0 != 1
  ${AndIf} $Elevated != 1
    ; Wait for the copy with administrator rights, so scripts see when the install is done.
    ClearErrors
    ExecShellWait "runas" "$EXEPATH" "$R9 /ELEVATED /LANG=$LANGUAGE"
    ${If} ${Errors}
      MessageBox MB_OK|MB_ICONSTOP "$(NeedAdmin)" /SD IDOK
      SetErrorLevel 5
    ${Else}
      SetErrorLevel 0
    ${EndIf}
    Quit
  ${EndIf}
  Call ApplyMode
FunctionEnd

Function SkipIfElevated
  ${If} $Elevated == 1
    Abort
  ${EndIf}
FunctionEnd

Function ModePage
  ${If} $FixedMode == 1
    Abort
  ${EndIf}
  !insertmacro MUI_HEADER_TEXT "$(ModeTitle)" "$(ModeSub)"
  nsDialogs::Create 1018
  Pop $0
  ${NSD_CreateRadioButton} 0 8u 100% 12u "$(ModeMe)"
  Pop $1
  ${NSD_CreateLabel} 13u 22u -13u 20u "$(ModeMeInfo)"
  Pop $0
  ${NSD_CreateRadioButton} 0 52u 100% 12u "$(ModeAll)"
  Pop $RadioAll
  ${NSD_CreateLabel} 13u 66u -13u 28u "$(ModeAllInfo)"
  Pop $0
  ${If} $AllUsers == 1
    ${NSD_Check} $RadioAll
  ${Else}
    ${NSD_Check} $1
  ${EndIf}
  ${NSD_OnClick} $1 UpdateShield
  ${NSD_OnClick} $RadioAll UpdateShield
  Call UpdateShield
  nsDialogs::Show
FunctionEnd

; The Next button shows the administrator shield when it will ask for permission.
Function UpdateShield
  Pop $0
  ${NSD_GetState} $RadioAll $0
  Call IsAdmin
  Pop $1
  GetDlgItem $2 $HWNDPARENT 1
  ${If} $0 == ${BST_CHECKED}
  ${AndIf} $1 != 1
    SendMessage $2 ${BCM_SETSHIELD} 0 1
  ${Else}
    SendMessage $2 ${BCM_SETSHIELD} 0 0
  ${EndIf}
FunctionEnd

Function ModeLeave
  GetDlgItem $2 $HWNDPARENT 1
  SendMessage $2 ${BCM_SETSHIELD} 0 0
  ${NSD_GetState} $RadioAll $0
  ${If} $0 == ${BST_CHECKED}
    StrCpy $AllUsers 1
    Call IsAdmin
    Pop $1
    ${If} $1 != 1
      ClearErrors
      ExecShell "runas" "$EXEPATH" "/ALLUSERS /ELEVATED /LANG=$LANGUAGE"
      ${If} ${Errors}
        MessageBox MB_OK|MB_ICONEXCLAMATION "$(NeedAdmin)"
        Abort
      ${EndIf}
      ; The copy with administrator rights carries on. Remove this account's own copy, if any,
      ; so Ksav is not listed twice. Progress is kept.
      ReadRegStr $3 HKCU "Software\Ksav" "InstallDir"
      ${If} $3 != ""
      ${AndIf} ${FileExists} "$3\Uninstall.exe"
        ExecWait '"$3\Uninstall.exe" /S _?=$3'
        Delete "$3\Uninstall.exe"
        RMDir "$3"
      ${EndIf}
      Quit
    ${EndIf}
  ${Else}
    StrCpy $AllUsers 0
    ReadRegStr $3 HKLM "Software\Ksav" "InstallDir"
    ${If} $3 != ""
      MessageBox MB_YESNO|MB_ICONQUESTION "$(AlsoAllUsers)" IDYES +2
      Abort
    ${EndIf}
  ${EndIf}
  Call ApplyMode
FunctionEnd

; From an installer with administrator rights, open Ksav through Explorer so it runs as the user.
Function LaunchApp
  ${If} $AllUsers == 1
    Exec '"$WINDIR\explorer.exe" "$INSTDIR\Ksav.exe"'
  ${Else}
    Exec '"$INSTDIR\Ksav.exe"'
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
  WriteRegStr SHCTX "Software\Ksav" "InstallDir" "$INSTDIR"
  ${If} $AllUsers == 1
    StrCpy $5 " /ALLUSERS"
  ${Else}
    StrCpy $5 ""
  ${EndIf}
  WriteRegStr SHCTX "${KEY}" "DisplayName" "Ksav"
  WriteRegStr SHCTX "${KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr SHCTX "${KEY}" "DisplayIcon" "$INSTDIR\Ksav.exe"
  WriteRegStr SHCTX "${KEY}" "Publisher" "Ksav"
  WriteRegStr SHCTX "${KEY}" "Comments" "Learn to type in English and Lashon Hakodesh"
  WriteRegStr SHCTX "${KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr SHCTX "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"$5'
  WriteRegStr SHCTX "${KEY}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe"$5 /S'
  WriteRegDWORD SHCTX "${KEY}" "NoModify" 1
  WriteRegDWORD SHCTX "${KEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/M=Ksav.exe /S=0K /G=0" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD SHCTX "${KEY}" "EstimatedSize" "$0"
SectionEnd

Function un.onInit
  SetRegView 64
  !insertmacro MUI_UNGETLANGUAGE
  ${GetParameters} $R9
  ClearErrors
  ${GetOptions} $R9 "/ALLUSERS" $0
  ${IfNot} ${Errors}
    StrCpy $AllUsers 1
  ${EndIf}
  ReadRegStr $0 HKLM "Software\Ksav" "InstallDir"
  ${If} $0 == $INSTDIR
    StrCpy $AllUsers 1
  ${EndIf}
  ${If} $AllUsers == 1
    SetShellVarContext all
    System::Call 'shell32::IsUserAnAdmin() i .r0'
    ${If} $0 != 1
      StrCpy $1 ""
      IfSilent 0 +2
      StrCpy $1 " /S"
      ClearErrors
      ExecShell "runas" "$INSTDIR\Uninstall.exe" "/ALLUSERS$1"
      Quit
    ${EndIf}
  ${EndIf}
FunctionEnd

Section "Uninstall"
  !insertmacro WaitForClose
  ; Remove only our own files, in case the folder holds others.
  Delete "$INSTDIR\Ksav.exe"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Ksav.lnk"
  Delete "$DESKTOP\Ksav.lnk"
  DeleteRegKey SHCTX "${KEY}"
  DeleteRegKey SHCTX "Software\Ksav"
  ; Progress belongs to each person, so it is only offered for removal in a single-account install.
  StrCmp $AllUsers 1 done
  IfFileExists "$LOCALAPPDATA\Ksav\progress.json" 0 done
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "$(RemoveData)" /SD IDNO IDNO done
  RMDir /r "$LOCALAPPDATA\Ksav"
  done:
SectionEnd
