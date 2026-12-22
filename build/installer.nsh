!macro customHeader
  !ifndef BUILD_UNINSTALLER
    !include "nsDialogs.nsh"

    LangString BarcaOptionsTitle ${LANG_UKRAINIAN} "Початкові налаштування"
    LangString BarcaOptionsTitle ${LANG_ENGLISH} "Initial Setup"

    LangString BarcaOptionsSubtitle ${LANG_UKRAINIAN} "Оберіть додаткові параметри встановлення Barca Tray"
    LangString BarcaOptionsSubtitle ${LANG_ENGLISH} "Choose additional installation options for Barca Tray"

    LangString BarcaOptDesktop ${LANG_UKRAINIAN} "Створити ярлик на робочому столі"
    LangString BarcaOptDesktop ${LANG_ENGLISH} "Create a desktop shortcut"

    LangString BarcaOptAutostart ${LANG_UKRAINIAN} "Запускати Barca Tray разом із Windows (у системному треї)"
    LangString BarcaOptAutostart ${LANG_ENGLISH} "Launch Barca Tray when Windows starts (in system tray)"

    Var BarcaOptionsDialog
    Var BarcaDesktopCheckbox
    Var BarcaAutostartCheckbox
    Var BarcaCreateDesktop
    Var BarcaEnableAutostart

    Function BarcaOptionsPageCreate
      !insertmacro MUI_HEADER_TEXT "$(BarcaOptionsTitle)" "$(BarcaOptionsSubtitle)"

      nsDialogs::Create 1018
      Pop $BarcaOptionsDialog
      ${If} $BarcaOptionsDialog == error
        Abort
      ${EndIf}

      ${NSD_CreateCheckbox} 0 12u 100% 14u "$(BarcaOptDesktop)"
      Pop $BarcaDesktopCheckbox
      ${If} $BarcaCreateDesktop == "1"
        ${NSD_Check} $BarcaDesktopCheckbox
      ${EndIf}

      ${NSD_CreateCheckbox} 0 36u 100% 14u "$(BarcaOptAutostart)"
      Pop $BarcaAutostartCheckbox
      ${If} $BarcaEnableAutostart == "1"
        ${NSD_Check} $BarcaAutostartCheckbox
      ${EndIf}

      nsDialogs::Show
    FunctionEnd

    Function BarcaOptionsPageLeave
      ${NSD_GetState} $BarcaDesktopCheckbox $0
      ${If} $0 == ${BST_CHECKED}
        StrCpy $BarcaCreateDesktop "1"
      ${Else}
        StrCpy $BarcaCreateDesktop "0"
      ${EndIf}

      ${NSD_GetState} $BarcaAutostartCheckbox $0
      ${If} $0 == ${BST_CHECKED}
        StrCpy $BarcaEnableAutostart "1"
      ${Else}
        StrCpy $BarcaEnableAutostart "0"
      ${EndIf}
    FunctionEnd
  !endif
!macroend

!macro customInit
  StrCpy $BarcaCreateDesktop "1"
  StrCpy $BarcaEnableAutostart "1"
!macroend

!macro customPageAfterChangeDir
  Page custom BarcaOptionsPageCreate BarcaOptionsPageLeave
!macroend

!macro customInstall
  ${If} $BarcaCreateDesktop == "1"
    CreateShortCut "$DESKTOP\Barca Tray.lnk" "$INSTDIR\Barca Tray.exe" "" "$INSTDIR\Barca Tray.exe" 0
  ${EndIf}

  ${If} $BarcaEnableAutostart == "1"
    WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "BarcaTray" '"$INSTDIR\Barca Tray.exe" --autostart'
  ${Else}
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "BarcaTray"
  ${EndIf}
!macroend

!macro customUnInstall
  Delete "$DESKTOP\Barca Tray.lnk"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "BarcaTray"
!macroend
