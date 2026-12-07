# electron-builder'ın NSIS kancaları: "Masaüstü kısayolu oluştur" kutusu ve güvenli kurulum klasörü.
# Kısayolu electron-builder değil bu dosya yönetir (package.json: createDesktopShortcut false).

!ifndef BUILD_UNINSTALLER
  !include nsDialogs.nsh
  Var desktopShortcut
  Var desktopShortcutBox
!endif

!macro customHeader
  !ifndef BUILD_UNINSTALLER
    LangString optionsTitle 1055 "Kurulum seçenekleri"
    LangString optionsTitle 1033 "Installation options"
    LangString optionsText 1055 "Kuruluma başlamadan önce seçimini yap."
    LangString optionsText 1033 "Choose your options before installing."
    LangString optionsFolder 1055 "PyQuest şu klasöre kurulacak:"
    LangString optionsFolder 1033 "PyQuest will be installed in:"
    LangString optionsDesktop 1055 "&Masaüstü kısayolu oluştur"
    LangString optionsDesktop 1033 "Create a &desktop shortcut"
  !endif
!macroend

!macro customInit
  StrCpy $desktopShortcut ${BST_CHECKED}

  # Sessiz kurulumda seçenek sayfası çalışmaz: dolu ve PyQuest'e ait olmayan klasörü (/D=) reddet, çıkış kodu 2.
  ${if} ${Silent}
  ${orIf} ${isUpdated}
    ${DirState} $INSTDIR $0
    ${if} $0 == 1
    ${andIfNot} ${FileExists} "$INSTDIR\${UNINSTALL_FILENAME}"
      SetErrorLevel 2
      Quit
    ${endIf}
  ${endIf}
!macroend

!macro customPageAfterChangeDir
  Page custom optionsPage

  Function optionsPage
    ${if} ${isUpdated}
      Abort
    ${endIf}

    # Kaldırıcı kurulum klasörünü tümüyle siler. Dolu ve PyQuest'e ait olmayan klasöre doğrudan kurma.
    ${StrContains} $0 "${APP_FILENAME}" $INSTDIR
    ${if} $0 == ""
      StrCpy $INSTDIR "$INSTDIR\${APP_FILENAME}"
    ${endIf}
    ${do}
      ${if} ${FileExists} "$INSTDIR\${UNINSTALL_FILENAME}"
        ${break}
      ${endIf}
      ${DirState} $INSTDIR $0
      ${if} $0 != 1
        ${break}
      ${endIf}
      StrCpy $INSTDIR "$INSTDIR\${APP_FILENAME}"
    ${loop}

    !insertmacro MUI_HEADER_TEXT "$(optionsTitle)" "$(optionsText)"
    nsDialogs::Create 1018
    Pop $0
    ${NSD_CreateLabel} 0 0 100% 12u "$(optionsFolder)"
    Pop $0
    ${NSD_CreateText} 0 14u 100% 13u "$INSTDIR"
    Pop $0
    SendMessage $0 ${EM_SETREADONLY} 1 0
    ${NSD_CreateCheckbox} 0 40u 100% 12u "$(optionsDesktop)"
    Pop $desktopShortcutBox
    ${NSD_SetState} $desktopShortcutBox $desktopShortcut
    ${NSD_OnClick} $desktopShortcutBox desktopShortcutClick
    nsDialogs::Show
  FunctionEnd

  # Sayfadan çıkışta değil tıklamada sakla: "Geri" çıkış işlevini çağırmaz.
  Function desktopShortcutClick
    Pop $0
    ${NSD_GetState} $desktopShortcutBox $desktopShortcut
  FunctionEnd
!macroend

# Yeniden kurulumda eski kaldırıcı kısayolu önce siler; güncellemede ($keepShortcuts) var olana dokunulmaz.
!macro customInstall
  # Kurulumdan sonra uygulama kısayolla değil doğrudan açılır: güncellemede Gezgin kısayolu açamayıp hata gösterdi.
  StrCpy $launchLink "$INSTDIR\${APP_EXECUTABLE_FILENAME}"

  ${if} $keepShortcuts == "false"
  ${andIf} $desktopShortcut == ${BST_CHECKED}
  ${andIfNot} ${isNoDesktopShortcut}
    CreateShortCut "$newDesktopLink" "$appExe" "" "$appExe" 0 "" "" "${APP_DESCRIPTION}"
    ClearErrors
    WinShell::SetLnkAUMI "$newDesktopLink" "${APP_ID}"
  ${endIf}
!macroend

!macro customUnInstall
  ${ifNot} ${isKeepShortcuts}
    WinShell::UninstShortcut "$oldDesktopLink"
    Delete "$oldDesktopLink"
  ${endIf}

  # electron-builder'ın sakladığı 119 MB'lık kurulum kopyası; kullanıcı verisi değil.
  ${ifNot} ${isUpdated}
    ${if} $installMode == "all"
      SetShellVarContext current
    ${endIf}
    Delete "$LOCALAPPDATA\${APP_PACKAGE_NAME}-updater\installer.exe"
    RMDir /r "$LOCALAPPDATA\${APP_PACKAGE_NAME}-updater\pending"
    RMDir "$LOCALAPPDATA\${APP_PACKAGE_NAME}-updater"
    ${if} $installMode == "all"
      SetShellVarContext all
    ${endIf}
  ${endIf}
!macroend
