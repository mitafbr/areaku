import 'package:flutter_test/flutter_test.dart';
import 'package:areaku/config.dart';

void main() {
  test('alamat awal AREAKU memakai https', () {
    expect(kStartUrl.startsWith('https://'), isTrue);
    expect(kInternalHosts, contains('areaku.vercel.app'));
  });
}
