package com.poultrypoint.monitoring;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.tasks.Tasks;
import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.nl.translate.TranslateLanguage;
import com.google.mlkit.nl.translate.Translation;
import com.google.mlkit.nl.translate.Translator;
import com.google.mlkit.nl.translate.TranslatorOptions;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "InterfaceLanguage")
public class InterfaceLanguagePlugin extends Plugin {
    private final ExecutorService worker = Executors.newSingleThreadExecutor();

    @PluginMethod
    public void prepare(PluginCall call) {
        String target = TranslateLanguage.fromLanguageTag(call.getString("code", ""));
        JSArray phrases = call.getArray("phrases");
        if (target == null || phrases == null) {
            call.reject("Unsupported language");
            return;
        }
        worker.execute(() -> {
            try (Translator translator = Translation.getClient(new TranslatorOptions.Builder()
                    .setSourceLanguage(TranslateLanguage.ENGLISH).setTargetLanguage(target).build())) {
                Tasks.await(translator.downloadModelIfNeeded(new DownloadConditions.Builder().requireWifi().build()));
                JSObject messages = new JSObject();
                for (int i = 0; i < phrases.length(); i++) {
                    if (Thread.currentThread().isInterrupted()) throw new InterruptedException();
                    String phrase = phrases.getString(i);
                    messages.put(phrase, Tasks.await(translator.translate(phrase)));
                }
                call.resolve(new JSObject().put("messages", messages));
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                call.reject("Translation interrupted");
            } catch (Exception exception) {
                call.reject("Language unavailable");
            }
        });
    }

    @Override
    protected void handleOnDestroy() {
        worker.shutdownNow();
        super.handleOnDestroy();
    }
}
