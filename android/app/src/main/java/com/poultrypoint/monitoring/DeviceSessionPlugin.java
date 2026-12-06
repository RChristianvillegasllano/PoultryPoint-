package com.poultrypoint.monitoring;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.os.Build;
import android.os.CancellationSignal;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyPermanentlyInvalidatedException;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

@CapacitorPlugin(name = "DeviceSession")
public class DeviceSessionPlugin extends Plugin {
    private static final String KEYSTORE = "AndroidKeyStore";
    private static final String TRANSFORMATION = "AES/GCM/NoPadding";

    private SharedPreferences saved() {
        return getContext().getSharedPreferences("poultry_device_session", Context.MODE_PRIVATE);
    }

    private boolean fingerprintReady() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R ||
            !getContext().getPackageManager().hasSystemFeature(PackageManager.FEATURE_FINGERPRINT)) return false;
        BiometricManager manager = getContext().getSystemService(BiometricManager.class);
        return manager != null && manager.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG)
            == BiometricManager.BIOMETRIC_SUCCESS;
    }

    private boolean hasSession() {
        SharedPreferences prefs = saved();
        return prefs.contains("ciphertext") && prefs.getLong("expiresAt", 0) > System.currentTimeMillis();
    }

    @PluginMethod
    public void info(PluginCall call) {
        boolean active = hasSession();
        boolean fingerprint = fingerprintReady();
        JSObject result = new JSObject();
        result.put("fingerprint", fingerprint);
        result.put("locked", active && saved().getBoolean("locked", false));
        if (active) result.put("firstName", saved().getString("firstName", ""));
        call.resolve(result);
    }

    private SecretKey key(boolean locked, boolean create) throws Exception {
        String alias = locked ? "poultry.session.biometric" : "poultry.session.device";
        KeyStore store = KeyStore.getInstance(KEYSTORE);
        store.load(null);
        if (store.getKey(alias, null) instanceof SecretKey existing) return existing;
        if (!create) throw new IllegalStateException("Session key is missing");
        KeyGenerator generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KEYSTORE);
        KeyGenParameterSpec.Builder spec = new KeyGenParameterSpec.Builder(alias,
            KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256);
        if (locked && Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            spec.setUserAuthenticationRequired(true)
                .setUserAuthenticationParameters(0, KeyProperties.AUTH_BIOMETRIC_STRONG);
        }
        generator.init(spec.build());
        return generator.generateKey();
    }

    @PluginMethod
    public void remember(PluginCall call) {
        String token = call.getString("token");
        Long expiresAt = call.getLong("expiresAt");
        boolean locked = Boolean.TRUE.equals(call.getBoolean("locked"));
        if (token == null || token.isEmpty() || expiresAt == null || expiresAt <= System.currentTimeMillis()) {
            call.reject("Sign in again to remember this session.");
            return;
        }
        if (locked && !fingerprintReady()) {
            call.reject("Fingerprint sign-in is unavailable on this device.");
            return;
        }
        try {
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            try {
                cipher.init(Cipher.ENCRYPT_MODE, key(locked, true));
            } catch (KeyPermanentlyInvalidatedException error) {
                KeyStore store = KeyStore.getInstance(KEYSTORE);
                store.load(null);
                store.deleteEntry("poultry.session.biometric");
                cipher.init(Cipher.ENCRYPT_MODE, key(locked, true));
            }
            useCipher(call, cipher, locked, "Enable fingerprint sign-in", approved -> {
                byte[] encrypted = approved.doFinal(token.getBytes(StandardCharsets.UTF_8));
                if (!saved().edit()
                    .putString("ciphertext", Base64.encodeToString(encrypted, Base64.NO_WRAP))
                    .putString("iv", Base64.encodeToString(approved.getIV(), Base64.NO_WRAP))
                    .putLong("expiresAt", expiresAt)
                    .putString("firstName", call.getString("firstName", ""))
                    .putBoolean("locked", locked).commit()) throw new IllegalStateException("Storage unavailable");
                call.resolve();
            });
        } catch (Exception error) {
            call.reject("This device could not remember the session.");
        }
    }

    @PluginMethod
    public void restore(PluginCall call) {
        SharedPreferences prefs = saved();
        boolean locked = prefs.getBoolean("locked", false);
        boolean usingFingerprint = Boolean.TRUE.equals(call.getBoolean("fingerprint"));
        if (!hasSession() || locked != usingFingerprint) {
            call.resolve(new JSObject());
            return;
        }
        if (locked && !fingerprintReady()) {
            call.reject("Fingerprint sign-in is unavailable. Log in with your password.");
            return;
        }
        try {
            long expiresAt = prefs.getLong("expiresAt", 0);
            String ciphertext = prefs.getString("ciphertext", "");
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.DECRYPT_MODE, key(locked, false),
                new GCMParameterSpec(128, Base64.decode(prefs.getString("iv", ""), Base64.NO_WRAP)));
            useCipher(call, cipher, locked, "Log in to PoultryPoint", approved -> {
                if (expiresAt <= System.currentTimeMillis() || !ciphertext.equals(saved().getString("ciphertext", null))) {
                    call.resolve(new JSObject());
                    return;
                }
                byte[] decoded = approved.doFinal(Base64.decode(ciphertext, Base64.NO_WRAP));
                JSObject result = new JSObject();
                result.put("token", new String(decoded, StandardCharsets.UTF_8));
                result.put("expiresAt", expiresAt);
                call.resolve(result);
            });
        } catch (Exception error) {
            call.reject("Log in with your password to renew this saved session.");
        }
    }

    @PluginMethod
    public void clear(PluginCall call) {
        if (saved().edit().clear().commit()) call.resolve();
        else call.reject("This device could not clear the saved session.");
    }

    private interface CipherAction {
        void run(Cipher cipher) throws Exception;
    }

    private void useCipher(PluginCall call, Cipher cipher, boolean locked, String title, CipherAction action) throws Exception {
        if (!locked) {
            action.run(cipher);
            return;
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) throw new IllegalStateException("Fingerprint unavailable");
        getActivity().runOnUiThread(() -> {
            try {
                CancellationSignal cancellation = new CancellationSignal();
                new BiometricPrompt.Builder(getActivity())
                    .setTitle(title)
                    .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG)
                    .setNegativeButton("Cancel", getActivity().getMainExecutor(), (dialog, which) -> cancellation.cancel())
                    .build().authenticate(new BiometricPrompt.CryptoObject(cipher), cancellation,
                        getActivity().getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                            @Override
                            public void onAuthenticationError(int code, CharSequence message) {
                                if (code == BiometricPrompt.BIOMETRIC_ERROR_USER_CANCELED ||
                                    code == BiometricPrompt.BIOMETRIC_ERROR_CANCELED) {
                                    call.reject("Fingerprint canceled.", "FINGERPRINT_CANCELED");
                                } else call.reject("Fingerprint couldn't verify you. Use your password.");
                            }

                            @Override
                            public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                                try {
                                    action.run(result.getCryptoObject().getCipher());
                                } catch (Exception error) {
                                    call.reject("This device could not unlock the saved session.");
                                }
                            }
                        });
            } catch (RuntimeException error) {
                call.reject("Fingerprint sign-in is unavailable. Use your password.");
            }
        });
    }
}
