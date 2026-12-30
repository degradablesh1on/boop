package com.boop.app;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.widget.*;
import java.io.ByteArrayInputStream;

/** A small browser that blocks common ad hosts and pop-ups. */
public class BrowserActivity extends Activity {
  private static final String[] ADS = {"doubleclick.net", "googlesyndication.com", "googleadservices.com",
    "adservice.google.com", "adnxs.com", "taboola.com", "outbrain.com", "popads.net", "propellerads.com",
    "adsterra.com", "criteo.com", "amazon-adsystem.com"};
  private WebView web;

  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    LinearLayout page = new LinearLayout(this);
    page.setOrientation(LinearLayout.VERTICAL);
    Button back = new Button(this);
    back.setText("Back to boop");
    back.setAllCaps(false);
    back.setOnClickListener(v -> finish());
    TextView address = new TextView(this);
    address.setSingleLine(true);
    address.setPadding(24, 8, 24, 8);
    web = new WebView(this);
    page.addView(back);
    page.addView(address);
    page.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
    setContentView(page);
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.getSettings().setAllowFileAccess(false);
    web.getSettings().setJavaScriptCanOpenWindowsAutomatically(false);
    web.setWebViewClient(new WebViewClient() {
      @Override
      public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        String host = r.getUrl().getHost();
        if (host != null)
          for (String ad : ADS)
            if (host.equals(ad) || host.endsWith("." + ad))
              return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
        return null;
      }
      @Override
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        String s = r.getUrl().getScheme();
        return !("https".equals(s) || "http".equals(s));
      }
      @Override
      public void doUpdateVisitedHistory(WebView v, String url, boolean reload) {
        address.setText(url);
      }
    });
    web.loadUrl(getIntent().getDataString());
  }

  @Override
  public void onBackPressed() {
    if (web.canGoBack()) web.goBack(); else super.onBackPressed();
  }

  @Override
  protected void onDestroy() {
    web.destroy();
    super.onDestroy();
  }
}
