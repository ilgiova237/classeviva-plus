"""Install offline fixtures in the disposable emulator checkout only."""
from pathlib import Path
import json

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
method = """
    @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
        String path = r.getUrl().getPath();
        String body = "";
        if(path.equals("/") && new File(getFilesDir(),"simulateOffline").exists()) {
            body="<script>window.fetch=()=>Promise.reject()</script>";
            return new WebResourceResponse("text/html","UTF-8",new ByteArrayInputStream(body.getBytes()));
        }
"""
for path, obj in fixtures.items():
    value = obj if isinstance(obj, str) else json.dumps(obj)
    method += f'if(path.{"equals" if path=="/" else "startsWith"}("{path}")) body={json.dumps(value)};\n'
method += """
        return new WebResourceResponse((path.equals("/")||path.endsWith(".php"))?"text/html":"application/json",
            "UTF-8",new ByteArrayInputStream(body.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
    }
"""
source.write_text(code.replace(marker,marker+method))

job = source.with_name("RegisterJob.java")
job_code=job.read_text()
assert marker in job_code
job_method=method.replace("Geografia","Matematica").replace('": 10,','": 11,')
assert job_method!=method and '": 11,' in job_method
job.write_text(job_code.replace(marker,marker+job_method))
