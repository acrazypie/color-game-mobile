package com.egenesio.colorgame;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.Plugin;

/**
 * The app's only activity. It has no launcher entry of its own: the launcher
 * icons are the activity-aliases in AndroidManifest.xml (".MainActivity" is the
 * default teal one, so home-screen shortcuts from before 1.5 keep working;
 * AppIconPlugin switches between them).
 */
public class GameActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // local plugins must be registered before super.onCreate
        registerPlugin(WindowBackgroundPlugin.class);
        registerPlugin(AppIconPlugin.class);
        // per build: the GitHub build adds ApkInstallerPlugin, the Play build nothing
        for (Class<? extends Plugin> plugin : FlavorPlugins.all()) {
            registerPlugin(plugin);
        }
        super.onCreate(savedInstanceState);
    }
}
