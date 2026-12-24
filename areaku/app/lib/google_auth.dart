// =====================================================================
// AREAKU · login Google native
// Google tidak mengizinkan login di dalam WebView (error "disallowed_useragent"),
// jadi web memanggil aplikasi lewat JavaScript handler "googleSignIn",
// lalu aplikasi yang membuka pemilih akun Google.
// =====================================================================
import 'package:google_sign_in/google_sign_in.dart';

import 'config.dart';

class GoogleAuth {
  GoogleAuth._();
  static bool _ready = false;

  static Future<void> _init() async {
    if (_ready) return;
    await GoogleSignIn.instance.initialize(serverClientId: kGoogleWebClientId);
    _ready = true;
  }

  /// Hasil untuk web: {email, name, picture} kalau berhasil, {error} kalau gagal/batal.
  static Future<Map<String, String>> signIn() async {
    try {
      await _init();
      final acct = await GoogleSignIn.instance.authenticate(scopeHint: const ['email', 'profile']);
      return {
        'email': acct.email,
        'name': acct.displayName ?? acct.email.split('@').first,
        'picture': acct.photoUrl ?? '',
      };
    } on GoogleSignInException catch (e) {
      if (e.code == GoogleSignInExceptionCode.canceled) return {'error': 'Login dibatalkan.'};
      return {
        'error': 'Login Google gagal (${e.code.name}). '
            'Pastikan OAuth client Android (id.areaku + SHA-1) sudah dibuat di Google Cloud.'
      };
    } catch (e) {
      return {'error': 'Login Google gagal. Cek koneksi internet lalu coba lagi.'};
    }
  }

  static Future<void> signOut() async {
    try {
      await _init();
      await GoogleSignIn.instance.signOut();
    } catch (_) {}
  }
}
