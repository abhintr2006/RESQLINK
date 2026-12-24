const { withSettingsGradle } = require('expo/config-plugins');

const START_MARKER = '// >>> resqlink-windows-short-paths';
const END_MARKER = '// <<< resqlink-windows-short-paths';

const WINDOWS_GRADLE_BLOCK = `${START_MARKER}
if (System.getProperty('os.name').toLowerCase().contains('win')) {
  def shortRoot = new File((System.getenv('SystemDrive') ?: 'C:') + '/r_cxx')
  gradle.beforeProject { proj ->
    if (proj.path != ':') {
      def shortId = Integer.toHexString(proj.path.hashCode())
      if (proj.path != ':app' && !proj.name.startsWith('expo')) {
        proj.layout.buildDirectory.set(new File(shortRoot, "b/\${shortId}"))
      }
      if (proj.path == ':app') {
        proj.afterEvaluate {
          proj.tasks.matching { it.name == 'generateAutolinkingNewArchitectureFiles' }.configureEach { t ->
            t.doLast {
              def cmakeFile = proj.file("build/generated/autolinking/src/main/jni/Android-autolinking.cmake")
              if (!cmakeFile.exists()) return
              def content = cmakeFile.getText("UTF-8")
              def matcher = (content =~ /"([^"]+\\/(?:android|Common)\\/[^"]*)"/)
              def replacements = [:]
              while (matcher.find()) {
                def fullPath = matcher.group(1)
                if (fullPath.length() > 140) {
                  def idx = fullPath.indexOf('/android/')
                  if (idx < 0) idx = fullPath.indexOf('/Common/')
                  if (idx > 0) {
                    def pkgRoot = fullPath.substring(0, idx)
                    if (!replacements.containsKey(pkgRoot)) {
                      def jName = Integer.toHexString(pkgRoot.hashCode())
                      def jDir = new File(shortRoot, "j/\${jName}")
                      jDir.parentFile.mkdirs()
                      if (!jDir.exists()) {
                        def targetWin = pkgRoot.replace('/', '\\\\')
                        def proc = ['cmd', '/c', 'mklink', '/J', jDir.absolutePath, targetWin].execute()
                        proc.waitFor()
                      }
                      if (jDir.exists()) {
                        replacements[pkgRoot] = jDir.absolutePath.replace('\\\\', '/')
                      }
                    }
                  }
                }
              }
              replacements.each { longPrefix, shortPrefix ->
                content = content.replace(longPrefix, shortPrefix)
              }
              cmakeFile.setText(content, "UTF-8")
            }
          }
        }
      }
      ["com.android.library", "com.android.application"].each { pluginId ->
        proj.plugins.withId(pluginId) {
          def androidExt = proj.extensions.findByName("android")
          if (androidExt != null) {
            androidExt.externalNativeBuild.cmake.buildStagingDirectory = new File(shortRoot, "c/\${shortId}")
            androidExt.defaultConfig.externalNativeBuild.cmake.arguments("-DCMAKE_OBJECT_PATH_MAX=230")
          }
        }
      }
    }
  }
}
${END_MARKER}`;

/**
 * Keep Windows CMake/codegen paths under 260 characters when using pnpm workspaces.
 */
module.exports = function withWindowsShortCxxPaths(config) {
  return withSettingsGradle(config, (modConfig) => {
    if (process.platform !== 'win32') {
      return modConfig;
    }
    let contents = modConfig.modResults.contents;
    const markerRegex = new RegExp(`${START_MARKER}[\\s\\S]*?${END_MARKER}\\r?\\n?`, 'g');
    contents = contents.replace(markerRegex, '').trimEnd();
    modConfig.modResults.contents = `${contents}\n\n${WINDOWS_GRADLE_BLOCK}\n`;
    return modConfig;
  });
};
