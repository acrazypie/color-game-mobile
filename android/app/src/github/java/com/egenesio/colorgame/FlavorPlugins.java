package com.egenesio.colorgame;

import com.getcapacitor.Plugin;
import java.util.Arrays;
import java.util.List;

/**
 * Local plugins of the GitHub build: it updates itself from GitHub releases
 * (ApkInstallerPlugin, native/updates.js). The Play build has its own copy of
 * this class without it, because Google Play forbids self-updates.
 */
final class FlavorPlugins {
    private FlavorPlugins() {}

    static List<Class<? extends Plugin>> all() {
        return Arrays.asList(ApkInstallerPlugin.class);
    }
}
