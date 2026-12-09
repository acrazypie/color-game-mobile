package com.egenesio.colorgame;

import com.getcapacitor.Plugin;
import java.util.Collections;
import java.util.List;

/**
 * Local plugins of the Play build: none. Play installs updates itself and
 * forbids apps from updating outside the store, so this build has no
 * ApkInstallerPlugin and no REQUEST_INSTALL_PACKAGES permission.
 */
final class FlavorPlugins {
    private FlavorPlugins() {}

    static List<Class<? extends Plugin>> all() {
        return Collections.emptyList();
    }
}
