package com.ezyparchi.purple;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.location.*;
import android.net.Uri;
import android.os.*;
import android.print.*;
import android.speech.RecognizerIntent;
import android.view.*;
import android.webkit.*;
import org.json.JSONObject;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class MainActivity extends Activity {
 private static final String HOST="appassets.androidplatform.net";
 private static final int SPEECH=10, OPEN_FILE=11, SAVE_FILE=12, MIC=20, LOCATION=21, NOTIFICATIONS=22;
 private WebView web;
 private WebView printView;
 private ValueCallback<Uri[]> fileCallback;
 private String pendingContent="";
 private LocationManager locationManager;
 private LocationListener locationListener;
 private final Handler handler=new Handler(Looper.getMainLooper());

 @Override public void onCreate(Bundle saved){
  super.onCreate(saved);
  getWindow().setStatusBarColor(Color.rgb(117,56,206));
  getWindow().setNavigationBarColor(Color.WHITE);
  web=new WebView(this);
  web.setBackgroundColor(Color.WHITE);
  web.setOnApplyWindowInsetsListener((v,insets)->{v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());return insets.consumeSystemWindowInsets();});
  WebSettings settings=web.getSettings();
  settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);
  settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);
  settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  settings.setMediaPlaybackRequiresUserGesture(true);
  settings.setSupportMultipleWindows(false);
  if(BuildConfig.DEBUG)WebView.setWebContentsDebuggingEnabled(true);
  web.addJavascriptInterface(new NativeBridge(),"NativeApp");
  web.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
    Uri u=request.getUrl();if(!HOST.equals(u.getHost()))return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    String path=u.getPath();if(path==null||path.equals("/"))path="/index.html";
    if(path.contains(".."))return null;
    try {String ext=path.substring(path.lastIndexOf('.')+1);String mime=ext.equals("js")?"text/javascript":ext.equals("css")?"text/css":ext.equals("svg")?"image/svg+xml":ext.equals("png")?"image/png":ext.equals("jpg")?"image/jpeg":ext.equals("webmanifest")?"application/manifest+json":"text/html";
     return new WebResourceResponse(mime,"UTF-8",getAssets().open(path.substring(1)));
    }catch(IOException e){return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
   }
   @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){
    Uri u=request.getUrl();if("https".equals(u.getScheme())&&HOST.equals(u.getHost()))return false;
    if(Arrays.asList("upi","https","http","tel","mailto").contains(u.getScheme())){try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(ActivityNotFoundException e){notifyJs("No app is installed to open this link.");}}
    return true;
   }
  });
  web.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> callback,FileChooserParams params){
    if(fileCallback!=null)fileCallback.onReceiveValue(null);fileCallback=callback;
    Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT);intent.addCategory(Intent.CATEGORY_OPENABLE);intent.setType("application/json");
    try{startActivityForResult(intent,OPEN_FILE);}catch(ActivityNotFoundException e){fileCallback.onReceiveValue(null);fileCallback=null;notifyJs("No file picker is available.");}return true;
   }
   @Override public void onPermissionRequest(PermissionRequest request){runOnUiThread(()->request.deny());}
  });
  setContentView(web);web.loadUrl("https://"+HOST+"/index.html");
 }
 private void js(String expression){runOnUiThread(()->web.evaluateJavascript(expression,null));}
 private void notifyJs(String message){js("window.onNativePermission&&window.onNativePermission("+JSONObject.quote(message)+")");}
 private void speechResult(String text,String error){js("window.onNativeSpeech&&window.onNativeSpeech("+JSONObject.quote(text)+","+JSONObject.quote(error)+")");}

 public class NativeBridge {
  @JavascriptInterface public void startSpeech(String language){runOnUiThread(()->{
   Intent intent=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE,language);intent.putExtra(RecognizerIntent.EXTRA_PROMPT,"Speak your bill details");intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1);intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true);
   try{startActivityForResult(intent,SPEECH);}catch(ActivityNotFoundException e){speechResult("","Speech recognition is not installed on this device. Type your bill details instead.");}
  });}
  @JavascriptInterface public void stopSpeech(){}
  @JavascriptInterface public void shareText(String text){runOnUiThread(()->{Intent intent=new Intent(Intent.ACTION_SEND);intent.setType("text/plain");intent.putExtra(Intent.EXTRA_TEXT,text);startActivity(Intent.createChooser(intent,"Share with"));});}
  @JavascriptInterface public void saveFile(String name,String mime,String content){runOnUiThread(()->{if(content.length()>25*1024*1024){notifyJs("File is too large to save.");return;}pendingContent=content;Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT);intent.addCategory(Intent.CATEGORY_OPENABLE);intent.setType(mime);intent.putExtra(Intent.EXTRA_TITLE,name.replaceAll("[^a-zA-Z0-9._-]","_"));try{startActivityForResult(intent,SAVE_FILE);}catch(ActivityNotFoundException e){notifyJs("No file picker is available.");}});}
  @JavascriptInterface public void printReceipt(String receipt){runOnUiThread(()->{
   printView=new WebView(MainActivity.this);printView.setWebViewClient(new WebViewClient(){@Override public void onPageFinished(WebView v,String url){PrintManager manager=(PrintManager)getSystemService(PRINT_SERVICE);PrintAttributes attrs=new PrintAttributes.Builder().setMediaSize(new PrintAttributes.MediaSize("RECEIPT","80mm Receipt",3150,12000)).setMinMargins(new PrintAttributes.Margins(100,100,100,100)).build();manager.print("Ezy Parchi Receipt",v.createPrintDocumentAdapter("Ezy Parchi Receipt"),attrs);}});
   String style="body{font:12px monospace;color:#111;margin:4mm}h2{text-align:center;font-size:22px;margin:0 0 10px}.receipt-shop,.receipt-address,.center{text-align:center}.receipt-address{white-space:pre-line}hr{border:0;border-top:1px dashed #444;margin:10px 0}.row{display:flex;justify-content:space-between;gap:12px}.grand{font-size:18px;font-weight:bold}table{width:100%;border-collapse:collapse;font:inherit}td,th{text-align:left;padding:7px 0;border-bottom:1px dotted #aaa}td:last-child,th:last-child{text-align:right;white-space:nowrap}small{display:block;font-size:10px}.receipt-note{white-space:pre-line}";
   printView.loadDataWithBaseURL(null,"<html><head><meta charset='utf-8'><style>"+style+"</style></head><body>"+receipt+"</body></html>","text/html","UTF-8",null);
  });}
  @JavascriptInterface public void requestMicrophone(){runOnUiThread(()->{if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)notifyJs("Microphone is ready");else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},MIC);});}
  @JavascriptInterface public void requestNotifications(){runOnUiThread(()->{NotificationManager manager=(NotificationManager)getSystemService(NOTIFICATION_SERVICE);manager.createNotificationChannel(new NotificationChannel("shop","Shop updates",NotificationManager.IMPORTANCE_DEFAULT));if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},NOTIFICATIONS);else notifyJs(manager.areNotificationsEnabled()?"Notifications enabled":"Notifications are disabled in Android settings");});}
  @JavascriptInterface public void requestLocation(){runOnUiThread(()->{if(checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)!=PackageManager.PERMISSION_GRANTED)requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION},LOCATION);else readLocation();});}
 }
 private void locationResult(Location location,String error){if(locationListener!=null&&locationManager!=null){try{locationManager.removeUpdates(locationListener);}catch(SecurityException ignored){}}locationListener=null;String coords=location==null?"0,0":location.getLatitude()+","+location.getLongitude();js("window.onNativeLocation&&window.onNativeLocation("+coords+","+JSONObject.quote(error)+")");}
 private void readLocation(){try{
  locationManager=(LocationManager)getSystemService(LOCATION_SERVICE);Location cached=locationManager.getLastKnownLocation(LocationManager.NETWORK_PROVIDER);if(cached!=null&&System.currentTimeMillis()-cached.getTime()<3600000){locationResult(cached,"");return;}
  locationListener=new LocationListener(){@Override public void onLocationChanged(Location l){locationResult(l,"");}@Override public void onProviderDisabled(String p){}@Override public void onProviderEnabled(String p){}@Override public void onStatusChanged(String p,int s,Bundle extras){}};
  locationManager.requestLocationUpdates(LocationManager.NETWORK_PROVIDER,0,0,locationListener);handler.postDelayed(()->{if(locationListener!=null)locationResult(null,"Location is unavailable. You can skip this step.");},12000);
 }catch(Exception e){locationResult(null,"Location is unavailable. Enable location services or skip this step.");}}
 @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){super.onRequestPermissionsResult(code,permissions,results);boolean ok=results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED;if(code==LOCATION){if(ok)readLocation();else locationResult(null,"Location access was not granted.");}else if(code==MIC)notifyJs(ok?"Microphone is ready":"Microphone access was not granted. You can still type bills.");else if(code==NOTIFICATIONS)notifyJs(ok?"Notifications enabled":"Notifications were not enabled.");}
 @Override protected void onActivityResult(int code,int result,Intent data){super.onActivityResult(code,result,data);
  if(code==SPEECH){ArrayList<String> matches=data==null?null:data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);speechResult(result==RESULT_OK&&matches!=null&&!matches.isEmpty()?matches.get(0):"",result==RESULT_OK?"":"Recording cancelled. You can type your bill details.");}
  if(code==OPEN_FILE&&fileCallback!=null){fileCallback.onReceiveValue(result==RESULT_OK&&data!=null&&data.getData()!=null?new Uri[]{data.getData()}:null);fileCallback=null;}
  if(code==SAVE_FILE){if(result==RESULT_OK&&data!=null&&data.getData()!=null){try(OutputStream out=getContentResolver().openOutputStream(data.getData())){if(out!=null){out.write(pendingContent.getBytes(StandardCharsets.UTF_8));notifyJs("File saved");}}catch(IOException e){notifyJs("The file could not be saved.");}}pendingContent="";}
 }
 @Override public void onBackPressed(){web.evaluateJavascript("window.onNativeBack?window.onNativeBack():false",value->{if(!"true".equals(value))finish();});}
 @Override protected void onDestroy(){if(locationListener!=null&&locationManager!=null){try{locationManager.removeUpdates(locationListener);}catch(SecurityException ignored){}}if(printView!=null)printView.destroy();if(web!=null)web.destroy();super.onDestroy();}
}
