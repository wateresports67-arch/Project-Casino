# Get the Project Casino Windows installer

**Important:** this source ZIP does not contain `Project Casino Setup.exe`. The installer must be compiled on a Windows build runner first. The included GitHub Actions workflow does that for you; it does not run on your PC.

## One-time setup

1. Sign in to GitHub and create a repository named `project-casino`.
2. Upload the complete contents of this project folder to that repository. Keep the `.github/workflows/build-installer.yml` file in its exact folder path; GitHub uses it to show the build button.
3. Open the repository's **Actions** tab.
4. Select **Build Project Casino Windows Installer** in the left sidebar.
5. Select **Run workflow**, keep the default branch selected, and press the green **Run workflow** button.
6. Open the running workflow. When it finishes successfully, scroll to **Artifacts** and download `Project-Casino-Windows-Installer-v0.9.0`.
7. Extract that artifact ZIP. It contains `Project Casino Setup 0.9.0.exe`. Double-click it to install. The installer creates a desktop shortcut and Start Menu entry.

## If the workflow fails

Open the failed workflow and expand the red step to see its error. Do not try to install from this source ZIP; it is not the compiled installer. Share the failing step's error text for troubleshooting.

## Notes

- The workflow builds a Windows x64 NSIS installer on GitHub's Windows runner.
- The installer is not code-signed. Windows may show an unknown-publisher / SmartScreen warning. Only proceed when you have confirmed the installer came from your own Project Casino repository build.
- This workflow creates an installer artifact; it does not publish an automatic update release. Automatic updates need a configured GitHub owner/repository and a release-publishing workflow.
- The GitHub artifact is available for 14 days after the workflow completes. Download it and keep a copy somewhere safe.
- No Node.js installation is needed on the gaming PC to install or play the compiled app.
