package ar.ritmo.fitness;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(RitmoHealthConnectPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
