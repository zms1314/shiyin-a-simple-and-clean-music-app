package com.shiyin.player.imported;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.Arrays;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/** Separate from player preferences. There is no plaintext fallback. */
final class AccountVault {
    private final SharedPreferences secrets;
    private static final String ALIAS = "shiyin.account.v1";
    private static final String INDEX = "library-index-v1";
    AccountVault(Context context) {
        secrets = context.getSharedPreferences(ALIAS, Context.MODE_PRIVATE);
    }
    private SecretKey key(boolean create) throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (ks.containsAlias(ALIAS)) return (SecretKey)ks.getKey(ALIAS, null);
        if (!create) throw new IllegalStateException();
        KeyGenerator gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        gen.init(new KeyGenParameterSpec.Builder(ALIAS,
                KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
        return gen.generateKey();
    }
    synchronized String read(String provider) {
        try {
            String value = secrets.getString(provider, "");
            if (value.isEmpty()) return "";
            byte[] data = Base64.decode(value, Base64.NO_WRAP);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, key(false), new GCMParameterSpec(128, data, 0, 12));
            cipher.updateAAD(provider.getBytes(StandardCharsets.UTF_8));
            return new String(cipher.doFinal(data, 12, data.length - 12), StandardCharsets.UTF_8);
        } catch (Exception unavailable) { return ""; }
    }
    // The player may read only its own library index, never a provider session.
    String readIndex(){return read(INDEX);}
    boolean writeIndex(String json){return write(INDEX,json);}
    synchronized boolean write(String provider, String value) {
        int limit=INDEX.equals(provider)?4*1024*1024:256*1024;
        if (value == null || value.length() > limit) return false;
        try {
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, key(true));
            cipher.updateAAD(provider.getBytes(StandardCharsets.UTF_8));
            byte[] iv = cipher.getIV();
            if (iv.length != 12) return false;
            byte[] body = cipher.doFinal(value.getBytes(StandardCharsets.UTF_8));
            byte[] packed = Arrays.copyOf(iv, iv.length + body.length);
            System.arraycopy(body, 0, packed, iv.length, body.length);
            return secrets.edit().putString(provider, Base64.encodeToString(packed, Base64.NO_WRAP)).commit();
        } catch (Exception unavailable) { return false; }
    }
    synchronized boolean remove(String provider) {
        return secrets.edit().remove(provider).commit();
    }
}
