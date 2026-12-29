package it.chefhub.app;

import android.content.Intent;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ChefNative.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Dopo una rotazione l'intent è lo stesso: la condivisione va letta una volta sola
        if (savedInstanceState != null) setIntent(new Intent(this, MainActivity.class));
    }

    @Override
    protected void onNewIntent(Intent intent) {
        setIntent(intent); // prima di super: i plugin leggono subito il nuovo intent
        super.onNewIntent(intent);
    }
}
