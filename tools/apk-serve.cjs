// Serves the debug APK to the phone over Wi-Fi: http://<pc>:8080/
const http = require('http'), fs = require('fs');
const APK = 'd:/Projects/brain-that-level/android/app/build/outputs/apk/debug/app-debug.apk';
http.createServer((req, res) => {
  if (req.url === '/brain-that-level.apk') {
    const st = fs.statSync(APK);
    res.writeHead(200, { 'Content-Type': 'application/vnd.android.package-archive', 'Content-Length': st.size, 'Content-Disposition': 'attachment; filename="brain-that-level.apk"' });
    return fs.createReadStream(APK).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<meta name="viewport" content="width=device-width"><body style="font:24px sans-serif;padding:40px"><a href="/brain-that-level.apk">Скачать Brain That Level (APK)</a></body>');
}).listen(8080, '0.0.0.0', () => console.log('apk server on 8080'));
