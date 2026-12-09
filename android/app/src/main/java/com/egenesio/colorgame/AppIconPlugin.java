package com.egenesio.colorgame;

import android.content.ComponentName;
import android.content.pm.PackageManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Settings › App icon: the launcher icon in the accent colour. Each icon is an
 * activity-alias of GameActivity in AndroidManifest.xml; exactly one is enabled.
 * ".MainActivity" is teal, the default, and keeps the pre-1.5 launcher name so
 * existing home-screen shortcuts survive the update.
 *
 * The switch happens when the app goes to the background: changing the
 * launcher component can make some launchers restart the app, which must not
 * happen while the person is in Settings.
 */
@CapacitorPlugin(name = "AppIcon")
public class AppIconPlugin extends Plugin {

    /** Accent → alias class name (relative to the package). Same names as native/ui.js. */
    static final String[][] ICONS = {
        { "teal", ".MainActivity" },
        { "lime", ".IconLime" },
        { "violet", ".IconViolet" },
        { "apricot", ".IconApricot" },
        { "amber", ".IconAmber" },
        { "sage", ".IconSage" },
        { "pink", ".IconPink" },
        { "coral", ".IconCoral" },
        { "periwinkle", ".IconPeriwinkle" },
        { "chalk", ".IconChalk" },
    };

    private String pending = null;

    private ComponentName component(String alias) {
        return new ComponentName(getContext().getPackageName(), getContext().getPackageName() + alias);
    }

    private static String aliasOf(String name) {
        for (String[] icon : ICONS) if (icon[0].equals(name)) return icon[1];
        return null;
    }

    /** The accent whose icon the launcher shows now. */
    private String current() {
        PackageManager pm = getContext().getPackageManager();
        for (String[] icon : ICONS) {
            int state = pm.getComponentEnabledSetting(component(icon[1]));
            boolean enabled = state == PackageManager.COMPONENT_ENABLED_STATE_ENABLED ||
                (state == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && icon[0].equals("teal"));
            if (enabled) return icon[0];
        }
        return "teal";
    }

    @PluginMethod
    public void get(PluginCall call) {
        JSObject out = new JSObject();
        out.put("name", pending != null ? pending : current());
        call.resolve(out);
    }

    /** Asks for the icon of accent `name`; applied when the app goes to the background. */
    @PluginMethod
    public void set(PluginCall call) {
        String name = call.getString("name");
        if (aliasOf(name) == null) {
            call.reject("unknown icon: " + name);
            return;
        }
        pending = name.equals(current()) ? null : name;
        call.resolve();
    }

    @Override
    protected void handleOnStop() {
        super.handleOnStop();
        if (pending == null) return;
        String target = pending;
        pending = null;
        PackageManager pm = getContext().getPackageManager();
        // enable the new icon first, so there is never a moment with no launcher entry
        pm.setComponentEnabledSetting(component(aliasOf(target)),
            PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
        for (String[] icon : ICONS) {
            if (icon[0].equals(target)) continue;
            pm.setComponentEnabledSetting(component(icon[1]),
                PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
        }
    }
}
