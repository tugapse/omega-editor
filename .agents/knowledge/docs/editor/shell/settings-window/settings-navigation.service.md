# SettingsNavigation (`editor/shell/settings-window/settings-navigation.service.ts`)

This service manages the opening of the Settings window, allowing navigation to specific sections or opening quality profile views.

## Look here to
- How do I open the Settings window to a specific section ID?
- Where is the logic to open the Settings window with the current editor version displayed in the footer?
- How can I trigger the opening of the quality profiles view within the settings?
- What is the default behavior when calling `open()` without a `SettingsSectionId`?

## Not here
- The definition of available settings sections: see [editor/shell/settings-window/settings-section.service.md](/editor/shell/settings-window/settings-section.md).
- The implementation details of the `SettingsWindow` component itself: see [editor/shell/settings-window/settings-window.md](/editor/shell/settings-window/settings-window.md).
- The specific version strings used: see [app/versions.md](/app/versions.md).

## How it works
### Opening Settings by Section
1. Call `open(section?: SettingsSectionId)`.
2. If `section` is provided, set it as the current section using `this.section.current.set(section)`.
3. Open the window using `this.windows.openOnce`, providing `SettingsWindow` as the component, 'settings' as the kind, and the translated title.
4. The footer is populated using the translated string referencing `VERSIONS.editor`.

### Opening Quality Profiles
1. Call `openQualityProfiles()`.
2. Set the quality mode to 'profile' using `this.quality.mode.set('profile')`.
3. Call `this.open('engineQuality')` to open the Settings window specifically on the 'engineQuality' section.

## Changing it
### Changing the default section opened in Settings
1. Modify the `open()` method to change the default section ID if `section` is null/undefined.
2. Ensure the `SettingsSectionId` enum is updated if a new default section is introduced.

### Modifying the window footer content
1. Update the translation key or the structure within `open()` to change the footer content displayed in the Settings window.
2. Verify that `VERSIONS.editor` is correctly populated in [app/versions.md](/app/versions.md).

## Contracts & pitfalls
- The `open()` method relies on `this.section.current` being correctly managed by [editor/shell/settings-window/settings-section.service.md](/editor/shell/settings-window/settings-section.md) to track the last viewed section.
- `openQualityProfiles()` assumes the 'engineQuality' section ID exists and is valid for navigation.
- The window opening relies on `WindowService` to handle the 'openOnce' logic correctly.

## Configuration
No configuration.
