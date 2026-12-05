# Project Casino: installer and future updates

Project Casino is configured for a Windows NSIS installer and in-app updates using `electron-updater` + GitHub Releases.

## Already configured
- Product name: **Project Casino**
- App ID: `com.projectcasino.explorer`
- Custom Windows icon: `assets/project-casino.ico`
- NSIS installer allows choosing an install folder.
- Installer creates a desktop shortcut and Start Menu shortcut.
- The Settings > Updates tab can check, download, and install published updates.
- A GitHub Actions workflow builds and publishes a Windows installer when a `v*` tag is pushed.

## One-time setup required before updates can reach players
1. Create a GitHub repository named `project-casino` under the account that will own the game.
2. In `package.json`, replace `YOUR_GITHUB_USERNAME` in `build.publish[0].owner` with that exact GitHub username or organization.
3. Push this project to that repository and enable GitHub Actions.
4. Push a version tag matching the package version, for example `v0.9.0`. GitHub Actions will build the NSIS installer and publish the release assets/`latest.yml` used by the updater.
5. For the next update, increase `version` in `package.json` (for example `0.9.0` to `0.9.1`), commit/push, then push the matching tag `v0.9.1`.

The updater does not magically host files: the GitHub repository and published release are required. Do not distribute an installer built before the repository owner is configured if you expect its update checker to find releases.

## Local Windows build
Run `BUILD_WINDOWS_EXE.bat`. The output is in `release/`. The NSIS installer creates the desktop and Start Menu shortcuts.

## Important
- Keep the same `appId` and GitHub repository for all future versions; changing either can break upgrade detection.
- Publish signed/official releases from the trusted repository only.
- Updates are supported for installed, packaged builds. Development mode reports that it cannot check for releases.
