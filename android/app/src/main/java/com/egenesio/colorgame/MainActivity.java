package com.egenesio.colorgame;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.Plugin;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // local plugins must be registered before super.onCreate
        registerPlugin(WindowBackgroundPlugin.class);
        // per build: the GitHub build adds ApkInstallerPlugin, the Play build nothing
        for (Class<? extends Plugin> plugin : FlavorPlugins.all()) {
            registerPlugin(plugin);
        }
        super.onCreate(savedInstanceState);
    }
}
