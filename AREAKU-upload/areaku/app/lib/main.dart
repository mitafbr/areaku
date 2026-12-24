// =====================================================================
// AREAKU · aplikasi Android
// Isi = web AREAKU (peta pembeli, beranda pedagang, ruang tim) di dalam WebView,
// ditambah kemampuan native: login Google, izin GPS, tombol kembali, tarik untuk
// refresh, layar offline, dan membuka Maps/WhatsApp/medsos di aplikasinya.
// =====================================================================
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:url_launcher/url_launcher.dart';

import 'config.dart';
import 'google_auth.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
    statusBarColor: Color(kMint),
    statusBarIconBrightness: Brightness.dark,
    systemNavigationBarColor: Colors.white,
    systemNavigationBarIconBrightness: Brightness.dark,
  ));
  runApp(const AreakuApp());
}

class AreakuApp extends StatelessWidget {
  const AreakuApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'AREAKU',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(kSalmon), primary: const Color(kSalmon)),
        scaffoldBackgroundColor: const Color(kMint),
        useMaterial3: true,
      ),
      home: const HomePage(),
    );
  }
}

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  InAppWebViewController? _web;
  PullToRefreshController? _refresh;
  double _progress = 0;
  bool _firstLoadDone = false;
  bool _offline = false;
  DateTime? _lastBack;

  final _settings = InAppWebViewSettings(
    applicationNameForUserAgent: kAppUserAgent,
    javaScriptEnabled: true,
    domStorageEnabled: true, // data demo & sesi login disimpan di localStorage
    databaseEnabled: true,
    geolocationEnabled: true,
    useShouldOverrideUrlLoading: true,
    mediaPlaybackRequiresUserGesture: false, // efek suara & musik AREAKU
    supportZoom: false,
    builtInZoomControls: false,
    displayZoomControls: false,
    cacheEnabled: true,
    allowsBackForwardNavigationGestures: true,
  );

  @override
  void initState() {
    super.initState();
    _refresh = PullToRefreshController(
      settings: PullToRefreshSettings(color: const Color(kSalmon)),
      onRefresh: () async => _web?.reload(),
    );
  }

  bool _isInternal(Uri uri) =>
      (uri.scheme == 'https' || uri.scheme == 'http') && kInternalHosts.contains(uri.host);

  Future<bool> _askLocation() async {
    var st = await Permission.locationWhenInUse.status;
    if (st.isGranted) return true;
    st = await Permission.locationWhenInUse.request();
    if (st.isPermanentlyDenied && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: const Text('Izin lokasi ditolak. Aktifkan di Setelan supaya GPS bisa dipakai.'),
        action: SnackBarAction(label: 'Setelan', onPressed: openAppSettings),
      ));
    }
    return st.isGranted;
  }

  Future<void> _openOutside(Uri uri) async {
    try {
      final ok = await launchUrl(uri, mode: LaunchMode.externalApplication);
      if (!ok && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Tidak ada aplikasi untuk membuka tautan ini.')));
      }
    } catch (_) {}
  }

  Future<void> _onBack() async {
    if (_web != null && await _web!.canGoBack()) {
      await _web!.goBack();
      return;
    }
    final now = DateTime.now();
    if (_lastBack == null || now.difference(_lastBack!) > const Duration(seconds: 2)) {
      _lastBack = now;
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Tekan sekali lagi untuk keluar'), duration: Duration(seconds: 2)));
      }
      return;
    }
    await SystemNavigator.pop();
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _onBack();
      },
      child: Scaffold(
        body: SafeArea(
          bottom: false,
          child: Stack(children: [
            InAppWebView(
              initialUrlRequest: URLRequest(url: WebUri(kStartUrl)),
              initialSettings: _settings,
              pullToRefreshController: _refresh,
              onWebViewCreated: (c) {
                _web = c;
                c.addJavaScriptHandler(handlerName: 'googleSignIn', callback: (_) => GoogleAuth.signIn());
                c.addJavaScriptHandler(handlerName: 'googleSignOut', callback: (_) async {
                  await GoogleAuth.signOut();
                  return true;
                });
              },
              shouldOverrideUrlLoading: (c, action) async {
                final url = action.request.url;
                if (url == null || action.isForMainFrame == false) return NavigationActionPolicy.ALLOW;
                final uri = Uri.parse(url.toString());
                if (_isInternal(uri) || ['about', 'data', 'blob', 'javascript'].contains(uri.scheme)) {
                  return NavigationActionPolicy.ALLOW;
                }
                await _openOutside(uri); // Google Maps, Street View, WhatsApp, mailto, YouTube, Instagram
                return NavigationActionPolicy.CANCEL;
              },
              onGeolocationPermissionsShowPrompt: (c, origin) async {
                final ok = await _askLocation();
                return GeolocationPermissionShowPromptResponse(origin: origin, allow: ok, retain: ok);
              },
              onProgressChanged: (c, p) {
                if (p == 100) _refresh?.endRefreshing();
                setState(() => _progress = p / 100);
              },
              onLoadStop: (c, url) {
                _refresh?.endRefreshing();
                if (!_firstLoadDone || _offline) setState(() { _firstLoadDone = true; _offline = false; });
              },
              onReceivedError: (c, request, error) {
                if (request.isForMainFrame == true && error.type != WebResourceErrorType.CANCELLED) {
                  _refresh?.endRefreshing();
                  setState(() => _offline = true);
                }
              },
            ),
            if (_progress < 1 && _firstLoadDone)
              Positioned(top: 0, left: 0, right: 0, child: LinearProgressIndicator(value: _progress, minHeight: 3, color: const Color(kSalmon), backgroundColor: Colors.transparent)),
            if (!_firstLoadDone && !_offline) const _Loading(),
            if (_offline) _Offline(onRetry: () { setState(() => _offline = false); _web?.reload(); }),
          ]),
        ),
      ),
    );
  }
}

class _Loading extends StatelessWidget {
  const _Loading();

  @override
  Widget build(BuildContext context) {
    return Container(
      color: const Color(kMint),
      alignment: Alignment.center,
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        ClipRRect(borderRadius: BorderRadius.circular(28), child: Image.asset('assets/branding/logo.png', width: 120, height: 120)),
        const SizedBox(height: 18),
        const Text('AREAKU', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: Color(kInk), letterSpacing: .5)),
        const SizedBox(height: 4),
        const Text('Menyalakan radar…', style: TextStyle(color: Color(kInk))),
        const SizedBox(height: 22),
        const SizedBox(width: 26, height: 26, child: CircularProgressIndicator(strokeWidth: 3, color: Color(kSalmon))),
      ]),
    );
  }
}

class _Offline extends StatelessWidget {
  const _Offline({required this.onRetry});
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Container(
      color: const Color(kMint),
      padding: const EdgeInsets.all(32),
      alignment: Alignment.center,
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        ClipRRect(borderRadius: BorderRadius.circular(24), child: Image.asset('assets/branding/logo.png', width: 96, height: 96)),
        const SizedBox(height: 20),
        const Text('Radar belum dapat sinyal', textAlign: TextAlign.center, style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: Color(kInk))),
        const SizedBox(height: 8),
        const Text('AREAKU butuh internet untuk menampilkan peta dan gerobak di sekitarmu. Cek data seluler atau Wi-Fi, lalu coba lagi.',
            textAlign: TextAlign.center, style: TextStyle(color: Color(kInk), height: 1.4)),
        const SizedBox(height: 22),
        FilledButton.icon(
          onPressed: onRetry,
          icon: const Icon(Icons.refresh),
          label: const Text('Coba lagi'),
          style: FilledButton.styleFrom(backgroundColor: const Color(kSalmon), padding: const EdgeInsets.symmetric(horizontal: 26, vertical: 14)),
        ),
      ]),
    );
  }
}
