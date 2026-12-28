"""Install offline fixtures in the disposable emulator checkout only."""
from pathlib import Path
import json
import os

assert os.environ.get("GITHUB_ACTIONS")=="true"

source = Path("app/src/main/java/it/classevivaplus/demo/RegistroActivity.java")
code = source.read_text()
marker = "portal.setWebViewClient(new WebViewClient() {"
assert marker in code
fixtures = {
    "/home/app/default/login.php": "<html><body>Offline test<script>document.cookie='fixture=active;path=/;Secure'</script></body></html>",
    "/": "<html><body>Offline test<script>if(!document.cookie.includes('fixture=active'))window.fetch=()=>Promise.reject()</script></body></html>",
    "/rest/w1/misc/whoami": {"id": 42, "nome": "Profilo prova"},
    "/rest/w1/students/42/grades26": {"grades":[{"evtId":10,"subjectDesc":"Geografia","displayValue":"8","evtDate":"2026-10-10"}]},
    "/rest/w1/students/42/overview/all26/": {
        "agenda":[{"subjectDesc":"Laboratorio","notes":"Porta il quaderno"}],
        "lessons":[{"subjectDesc":"Italiano","lessonArg":"Poesia"}]
    }
}
version=os.environ.get("TEST_VERSION")
if not version:
    identity=source.with_name("IdentityActivity.java")
    login=identity.read_text()
    point="browser.setWebViewClient(new WebViewClient(){"
    assert point in login
    fake="""
            @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
                String domain=r.getUrl().getHost(),path=r.getUrl().getPath();
                String html="Unknown";
                if("web.spaggiari.eu".equals(domain)&&path.endsWith("login.php"))
                    html="<a href='https://provider.invalid/signin'>Provider simulato</a>"+
                        "<p><a href='https://idserver.servizicie.interno.gov.it/OpenApp?test=invalid'>Rientro errato</a></p>"+
                        "<p><a href='https://idserver.servizicie.interno.gov.it/OpenApp?test=ok'>Rientro valido</a></p>";
                if("provider.invalid".equals(domain))
                    html="<a href='https://web.spaggiari.eu/profile'>Conferma prova</a>";
                if("web.spaggiari.eu".equals(domain)&&path.equals("/profile"))
                    html="<script>document.cookie='fixture=active;path=/;Secure;Max-Age=3600'</script>Profilo selezionato";
                return new WebResourceResponse("text/html","UTF-8",new java.io.ByteArrayInputStream(
                    ("<meta name='viewport' content='width=device-width'><body style='padding:48px;font-size:22px'>"+html).getBytes()));
            }
    """
    # Intercept the outgoing intent entirely inside the disposable checkout.
    # No CieID app, user account, identity document or network is involved.
    call="startActivityForResult(intent,CIE);"
    assert login.count(call)==1
    login=login.replace(call,"""
            if(!"it.ipzs.cieid".equals(intent.getComponent().getPackageName()) ||
               !"it.ipzs.cieid.BaseActivity".equals(intent.getComponent().getClassName()) ||
               !Intent.ACTION_VIEW.equals(intent.getAction()))throw new AssertionError();
            String callback="ok".equals(intent.getData().getQueryParameter("test")) ?
                "https://web.spaggiari.eu/profile" : "https://web.spaggiari.eu.invalid/profile";
            browser.post(()->onActivityResult(CIE,RESULT_OK,new Intent().putExtra("URL",callback)));
    """)
    identity.write_text(login.replace(point,point+fake))
    fixtures["/rest/w1/students/42/noticeboard"]={"items":[{"cntTitle":"Avviso prova","evtCode":"A",
        "pubId":12,"attachments":[{"attachNum":1,"fileName":"Prova.pdf"}]}]}
    fixtures["/rest/w1/students/42/noticeboard/attach/A/12/1"]="Allegato dimostrativo"
if version:
    # Only the initial emulator login can issue a cookie. A missing cookie
    # or explicit expiry must give 401 rather than a cached dashboard.
    fixtures["/rest/w1/students/42/grades26"]["grades"][0]["subjectDesc"]="Test "+version
    fixtures["/"] = """<html><body>Offline test<script>
        if (!document.cookie.includes('fixture=active'))
            window.fetch=async()=>new Response(null,{status:401});
        </script></body></html>"""
method = """
    @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
        String path = r.getUrl().getPath();
        String body = "";
        if(path.equals("/") && new File(getFilesDir(),"denied").exists()) {
            body="<script>window.fetch=async()=>new Response(null,{status:403})</script>";
            return new WebResourceResponse("text/html","UTF-8",new ByteArrayInputStream(body.getBytes()));
        }
        if(path.equals("/") && new File(getFilesDir(),"expired").exists()) {
            body="<script>window.fetch=async()=>new Response(null,{status:401})</script>";
            return new WebResourceResponse("text/html","UTF-8",new ByteArrayInputStream(body.getBytes()));
        }
        if(path.equals("/") && new File(getFilesDir(),"simulateOffline").exists()) {
            body="<script>window.fetch=()=>Promise.reject()</script>";
            return new WebResourceResponse("text/html","UTF-8",new ByteArrayInputStream(body.getBytes()));
        }
"""
for path, obj in fixtures.items():
    value = obj if isinstance(obj, str) else json.dumps(obj)
    method += f'if(path.{"equals" if path=="/" else "startsWith"}("{path}")) body={json.dumps(value)};\n'
method += """
        if(path.equals("/rest/w1/students/42/noticeboard/attach/A/12/1"))
            return new WebResourceResponse("application/pdf",null,new ByteArrayInputStream(body.getBytes()));
        if(new File(getFilesDir(),"otherProfile").exists()){
            if(path.equals("/rest/w1/misc/whoami"))body="{\\"id\\":43,\\"nome\\":\\"Secondo test\\"}";
            if(path.equals("/rest/w1/students/43/grades26"))body="{\\"grades\\":[{\\"subjectDesc\\":\\"Chimica\\",\\"displayValue\\":\\"7\\"}]}";
        }
        return new WebResourceResponse((path.equals("/")||path.endsWith(".php"))?"text/html":"application/json",
            "UTF-8",new ByteArrayInputStream(body.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
    }
"""
if version=="0.9.0":
    method=method.replace("        return new WebResourceResponse((path", """
        if(Profiles.second) body=body.replace("fixture=active","fixture=second")
            .replace("Profilo prova","Secondo simulato").replace("Test 0.9.0","Scienze");
        return new WebResourceResponse((path""")
if not version:
    # CI-only viewer in a separate process, registered only in the disposable checkout.
    viewer=source.with_name("FixtureViewer.java")
    viewer.write_text("""
package it.classevivaplus.demo;
public class FixtureViewer extends android.app.Activity {
    public void onCreate(android.os.Bundle state){
        super.onCreate(state);
        android.content.Intent i=getIntent();
        if(!android.content.Intent.ACTION_VIEW.equals(i.getAction()) ||
            (i.getFlags()&android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)==0 ||
            (i.getFlags()&android.content.Intent.FLAG_GRANT_WRITE_URI_PERMISSION)!=0)
            throw new AssertionError();
        try(java.io.InputStream stream=getContentResolver().openInputStream(i.getData())){
            if(!"Allegato dimostrativo".equals(new String(stream.readAllBytes())))throw new AssertionError();
        }catch(Exception e){throw new AssertionError(e);}
        android.widget.Button b=new android.widget.Button(this);
        b.setText("Documento di prova aperto");
        b.setOnClickListener(v->finish());
        setContentView(b);
    }
}
""")
    manifest=Path("app/src/main/AndroidManifest.xml")
    manifest.write_text(manifest.read_text().replace("</application>",
        '<activity android:name=".FixtureViewer" android:process=":preview" android:exported="false"/></application>'))
    assert "startActivity(chooser);" in code
    code=code.replace("startActivity(chooser);","""
        android.content.Intent testOpen=chooser.getParcelableExtra(android.content.Intent.EXTRA_INTENT);
        testOpen.setClass(this,FixtureViewer.class);
        startActivity(testOpen);""")
source.write_text(code.replace(marker,marker+method))

job = source.with_name("RegisterJob.java")
if version:
    raise SystemExit(0)
job_code=job.read_text()
assert marker in job_code
job_method=method.replace("Geografia","Matematica").replace('": 10,','": 11,')
assert job_method!=method and '": 11,' in job_method
job.write_text(job_code.replace(marker,marker+job_method))

# Exercise the standard photo result and notification failure dialogs without
# involving a real camera, gallery or account. Only the emulator checkout is edited.
main=source.with_name("MainActivity.java")
text=main.read_text()
point="super.onCreate(state);"
assert point in text
fixture='''
        if(getIntent().getBooleanExtra("demoFixture",false)){
            try{
                org.json.JSONArray versions=new org.json.JSONArray("[{tag_name:'v0.9.9',assets:[{name:'ClasseVivaPlus-0.9.9.apk'}]},{tag_name:'v0.9.71',assets:[{name:'ClasseVivaPlus-0.9.71.apk'}]},{tag_name:'v1.0.0',draft:true},{tag_name:'v2.0.0',assets:[]}]");
                if(!"0.9.71".equals(ReleaseCheck.latest(versions)))throw new AssertionError();
            }catch(org.json.JSONException e){throw new AssertionError(e);}
            android.graphics.Bitmap image=android.graphics.Bitmap.createBitmap(260,260,android.graphics.Bitmap.Config.ARGB_8888);
            try{
                com.google.zxing.common.BitMatrix qr=new com.google.zxing.MultiFormatWriter().encode(
                    "DEMO960",com.google.zxing.BarcodeFormat.QR_CODE,260,260);
                for(int y=0;y<260;y++)for(int x=0;x<260;x++) image.setPixel(x,y,qr.get(x,y)?0xffffffff:0xff000000);
            }catch(Exception e){throw new AssertionError(e);}
            LocalTools.read(this,LocalTools.PHOTO,new android.content.Intent().putExtra("data",image));
            getWindow().getDecorView().postDelayed(()->LocalTools.notifyTest(this),1800);
        }
'''
main.write_text(text.replace(point,point+fixture))
