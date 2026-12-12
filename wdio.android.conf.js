import { sharedConfig } from './wdio.shared.conf.js'
import { loadEnv } from './tests/support/loadEnv.js'

const env = loadEnv()

export const config = {
  ...sharedConfig,

  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': env.device.name || 'Android Emulator',
      'appium:udid': env.device.udid || undefined,
      'appium:platformVersion': env.device.platformVersion || undefined,
      // The APK is installed by `onPrepare` (tests/support/apk.js), once per run; Appium only opens the
      // already installed app.
      'appium:appPackage': env.app.appPackage,
      'appium:appActivity': env.app.appActivity,
      // State reset is done by the framework before every scenario (tests/support/appLifecycle.js),
      // so Appium must not reset on its own.
      'appium:noReset': true,
      'appium:autoGrantPermissions': true,
      'appium:newCommandTimeout': 120,
    },
  ],
}
