/* eslint-disable @typescript-eslint/no-require-imports -- Expo config plugins load as CommonJS */
// Release builds shrink code with R8. Notifee uses WorkManager, which uses Room, and Room finds its
// generated database class by name, so R8 must keep it. Without these rules the release app crashes
// at start ("Failed to create an instance of WorkDatabase"). Found on the Galaxy A50s, 4 Dec 2026.
const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const MARK = '# hydration-care: keep rules';
const RULES = `
${MARK}
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class androidx.work.impl.WorkDatabase_Impl { *; }
-keep class io.invertase.notifee.** { *; }
-keep class app.notifee.core.** { *; }
`;

module.exports = function withReleaseKeepRules(config) {
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const file = path.join(cfg.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
      const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      if (!text.includes(MARK)) fs.writeFileSync(file, text + RULES);
      return cfg;
    },
  ]);
};
