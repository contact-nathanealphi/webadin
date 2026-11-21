// Helper murni (aman di client & server) untuk validasi format email,
// deteksi typo domain populer, dan penolakan domain fiktif/sementara.

const EMAIL_RE = /^[^\s@]+@[^\s@.]+\.[^\s@]{2,}$/;

const COMMON_PROVIDERS = [
  "gmail.com",
  "yahoo.com",
  "yahoo.co.id",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "live.com",
] as const;

const SAFE_PROVIDERS = new Set<string>([
  ...COMMON_PROVIDERS,
  "msn.com",
  "mail.com",
  "ymail.com",
  "proton.me",
  "protonmail.com",
  "pm.me",
  "zoho.com",
  "aol.com",
  "gmx.com",
  "me.com",
  "mac.com",
  "fastmail.com",
]);

const BLOCKED_DUMMY_DOMAINS = new Set<string>([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "testing.com",
  "invalid.com",
  "fake.com",
  "dummy.com",
  "asal.com",
  "asdf.com",
  "asdasd.com",
  "qwe.com",
  "qwerty.com",
  "abc.com",
  "123.com",
  "mailinator.com",
  "yopmail.com",
  "tempmail.com",
  "guerrillamail.com",
  "10minutemail.com",
  "trashmail.com",
]);

const EXPLICIT_TYPOS: Record<string, string> = {
  "gmmm.com": "gmail.com",
  "gmmail.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmial.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.cim": "gmail.com",
  "gmail.ocm": "gmail.com",
  "yaho.com": "yahoo.com",
  "yhoo.com": "yahoo.com",
  "yahoo.co": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com",
  "outlook.con": "outlook.com",
  "hotmal.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "icoud.com": "icloud.com",
  "iclod.com": "icloud.com",
  "icloud.con": "icloud.com",
};

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => i);
  for (let j = 1; j <= b.length; j += 1) {
    let prev = dp[0];
    dp[0] = j;
    for (let i = 1; i <= a.length; i += 1) {
      const temp = dp[i];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i] = Math.min(dp[i] + 1, dp[i - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[a.length];
}

function collapseRepeats(s: string): string {
  return s.replace(/(.)\1+/g, "$1");
}

/** Mengembalikan domain saran jika domain email terindikasi salah ketik, atau null jika aman. */
export function suggestEmailDomainTypo(email: string): string | null {
  const atIdx = email.lastIndexOf("@");
  if (atIdx < 1) return null;
  const domain = email.slice(atIdx + 1).trim().toLowerCase();
  if (!domain) return null;

  if (SAFE_PROVIDERS.has(domain)) return null;
  if (EXPLICIT_TYPOS[domain]) return EXPLICIT_TYPOS[domain];

  const collapsed = collapseRepeats(domain);
  for (const provider of COMMON_PROVIDERS) {
    if (collapsed === collapseRepeats(provider)) return provider;
    if (editDistance(domain, provider) <= 2) return provider;
  }
  return null;
}

const BLOCKED_LOCAL_PARTS = new Set<string>([
  "test",
  "testing",
  "tester",
  "tes",
  "coba",
  "ujicoba",
  "asal",
  "asalan",
  "ngawur",
  "dummy",
  "fake",
  "fiktif",
  "invalid",
  "none",
  "null",
  "noemail",
  "noreply",
  "asdf",
  "asdfgh",
  "qwe",
  "qwerty",
  "zxcv",
  "zxcvbn",
  "abc",
  "abcd",
  "abcde",
  "abcdef",
  "xyz",
  "123",
  "1234",
  "12345",
  "123456",
  "12345678",
  "aaa",
  "aaaa",
  "bbb",
  "xxx",
  "user",
  "sample",
  "contoh",
  "namakamu",
  "emailkamu",
  "anonymous",
  "anon",
]);

function isDummyLocalPart(local: string, domain: string): string | null {
  const base = local.split("+")[0].toLowerCase();
  if (base.length < 2) {
    return "Alamat email terlalu pendek atau tidak valid";
  }
  if ((COMMON_PROVIDERS as readonly string[]).includes(domain) && base.length < 3) {
    return "Alamat email terlalu pendek untuk penyedia email ini";
  }

  const normalized = base.replace(/[._-]/g, "");
  if (
    BLOCKED_LOCAL_PARTS.has(normalized) ||
    /^\d+$/.test(normalized) ||
    /^(.)\1{2,}$/.test(normalized)
  ) {
    return "Gunakan alamat email aktif yang valid, bukan email contoh/asal";
  }
  return null;
}

/** Validasi sintaks dasar, blokir domain & username dummy/asal, dan deteksi typo domain email. */
export function validateEmailAddress(email: string): string | null {
  const trimmed = email.trim();
  if (!EMAIL_RE.test(trimmed) || trimmed.includes("..")) {
    return "Email tidak valid";
  }

  const atIdx = trimmed.lastIndexOf("@");
  const local = trimmed.slice(0, atIdx);
  const domain = trimmed.slice(atIdx + 1).toLowerCase();
  const tld = domain.slice(domain.lastIndexOf(".") + 1);
  if (!/^[a-z]{2,24}$/.test(tld)) {
    return "Email tidak valid";
  }

  if (BLOCKED_DUMMY_DOMAINS.has(domain)) {
    return "Gunakan alamat email aktif yang valid, bukan domain contoh/sementara";
  }

  const localErr = isDummyLocalPart(local, domain);
  if (localErr) return localErr;

  const suggestion = suggestEmailDomainTypo(trimmed);
  if (suggestion) {
    return `Domain email terindikasi salah ketik. Maksud Anda @${suggestion}?`;
  }
  return null;
}
