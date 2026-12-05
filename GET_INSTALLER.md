# Get the Project GTA X Windows installer

**Important:** this source ZIP does not contain `Project GTA X Setup.exe`. The installer must be compiled on a Windows build runner first. The included GitHub Actions workflow does that for you; it does not run on your PC.

## One-time setup

1. Open the existing `wateresports67-arch/Project-Casino` repository.
2. Open the repository's **Actions** tab.
3. Select **Build Project GTA X Windows Installer** in the left sidebar.
4. Select **Run workflow**, keep the default branch selected, and press the green **Run workflow** button.
5. Open the running workflow. When it finishes successfully, scroll to **Artifacts** and download `Project-GTA-X-Windows-Installer-v0.9.4`.
6. Extract that artifact ZIP. It contains `Project GTA X Setup 0.9.4.exe`. Double-click it to install. The installer creates a desktop shortcut and Start Menu entry.

## If the workflow fails

Open the failed workflow and expand the red step to see its error. Do not try to install from this source ZIP; it is not the compiled installer. Share the failing step's error text for troubleshooting.

## Notes

- The workflow builds a Windows x64 NSIS installer on GitHub's Windows runner.
- The installer is not code-signed. Windows may show an unknown-publisher / SmartScreen warning. Only proceed when you have confirmed the installer came from your own Project GTA X repository build.
- This workflow creates an installer artifact; it does not publish an automatic update release. Automatic updates need a configured GitHub owner/repository and a release-publishing workflow.
- The GitHub artifact is available for 14 days after the workflow completes. Download it and keep a copy somewhere safe.
- No Node.js installation is needed on the gaming PC to install or play the compiled app.
