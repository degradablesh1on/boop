package com.boop.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import java.util.ArrayList;

public class MainActivity extends Activity {
  private static final String HOME = "https://degradablesh1on.github.io/boop/";
  private WebView web;
  private ValueCallback<Uri[]> picking;

  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    web = new WebView(this);
    setContentView(web);
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.getSettings().setDatabaseEnabled(true);
    web.setWebViewClient(new WebViewClient() {
      @Override
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!r.isForMainFrame() || u.toString().startsWith(HOME)) return false;
        String s = u.getScheme();
        if ("https".equals(s) || "http".equals(s)) {
          startActivity(new Intent(MainActivity.this, BrowserActivity.class).setData(u));
        }
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override
      public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> callback, FileChooserParams params) {
        if (picking != null) picking.onReceiveValue(null);
        picking = callback;
        ArrayList<String> types = new ArrayList<>();
        for (String t : params.getAcceptTypes())
          for (String part : t.split(",")) if (part.contains("/")) types.add(part.trim());
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        if (!types.isEmpty()) i.putExtra(Intent.EXTRA_MIME_TYPES, types.toArray(new String[0]));
        startActivityForResult(i, 1);
        return true;
      }
    });
    web.loadUrl(HOME);
  }

  @Override
  protected void onActivityResult(int request, int result, Intent data) {
    if (request == 1 && picking != null) {
      picking.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
      picking = null;
    }
  }

  @Override
  public void onBackPressed() {
    if (web.canGoBack()) web.goBack(); else super.onBackPressed();
  }
}
