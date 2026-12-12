package com.poultrypoint.monitoring;

import android.os.Bundle;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        registerPlugin(DeviceSessionPlugin.class);
        registerPlugin(InterfaceLanguagePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
