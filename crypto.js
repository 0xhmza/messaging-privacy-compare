/*
 * Encryption algorithms per app, compiled on 2026-11-30. Not scored.
 * Only what a source states is listed; anything else says it is not confirmed.
 *
 * basis: "primary"   specification or vendor document
 *        "secondary" third-party research or an excerpt of a document
 *        "partial"   protocol known, primitives not (fully) confirmed
 */
const BASIS = {
  primary: "Specification or vendor document",
  secondary: "Third-party or excerpted source",
  partial: "Not fully confirmed"
};

const NOT_CONFIRMED = "Not confirmed";

/* protocol and short are shown in the table; rows are shown on the profile. */
const algo = (protocol, short, basis, rows, sources) => ({ protocol, short, basis, rows, sources });

const CRYPTO = {
  signal: algo("Signal Protocol", "AES-256-CBC · X25519 + ML-KEM", "primary", {
    "Protocol": "PQXDH session setup, then the Triple Ratchet (Double Ratchet plus the SPQR post-quantum ratchet).",
    "Key agreement": "X25519 or X448. The PQXDH specification's example pairs it with a Kyber-1024 class KEM.",
    "Message cipher": "AES-256 in CBC mode, the specification's concrete recommended option.",
    "Integrity and KDF": "HMAC with SHA-256 or SHA-512; HKDF.",
    "Post-quantum": "ML-KEM-768 in the SPQR ratchet.",
    "Not checked": "Group and call primitives."
  }, [
    ["Signal: Double Ratchet specification", "https://signal.org/docs/specifications/doubleratchet/"],
    ["Signal: PQXDH specification", "https://signal.org/docs/specifications/pqxdh/"],
    ["Signal: post-quantum ratchet", "https://signal.org/blog/spqr/"]
  ]),
  threema: algo("NaCl box + Ibex", "XSalsa20-Poly1305 · X25519", "secondary", {
    "Protocol": "NaCl box model, with the Ibex protocol for forward secrecy.",
    "Key agreement": "ECDH on Curve25519.",
    "Message cipher": "XSalsa20.",
    "Integrity": "Poly1305.",
    "Post-quantum": "No deployment confirmed."
  }, [["Threema: cryptography whitepaper", "https://threema.com/assets/documents/threema-cryptography-whitepaper.pdf"]]),
  simplex: algo("Double Ratchet + PQ KEM", "AES-256-GCM · X448 + sntrup761", "primary", {
    "Protocol": "Double Ratchet with encrypted headers and a double post-quantum KEM.",
    "Key agreement": "Curve448 Diffie-Hellman.",
    "Message cipher": "AES-256-GCM for message bodies and headers.",
    "Integrity and KDF": "GCM authentication; HKDF-SHA512.",
    "Post-quantum": "sntrup761.",
    "Not checked": "Call primitives."
  }, [["SimpleX: post-quantum double ratchet specification", "https://github.com/simplex-chat/simplexmq/blob/stable/protocol/pqdr.md"]]),
  session: algo("Session Protocol", "XSalsa20-Poly1305 · X25519", "secondary", {
    "Protocol": "Signed payload wrapped in a libsodium sealed box.",
    "Key agreement": "X25519.",
    "Message cipher": "XSalsa20 (libsodium box construction).",
    "Integrity": "Poly1305.",
    "Signatures": "Ed25519.",
    "Post-quantum": "Not in released apps; planned with Protocol V2."
  }, [
    ["Session: protocol technical information", "https://getsession.org/session-protocol-technical-information"],
    ["libsodium: public-key box", "https://doc.libsodium.org/public-key_cryptography/authenticated_encryption"]
  ]),
  element: algo("Olm + Megolm", "AES-256-CBC · Curve25519", "primary", {
    "Protocol": "Olm double ratchet for one-to-one, Megolm for rooms.",
    "Key agreement": "Curve25519 triple Diffie-Hellman.",
    "Message cipher": "AES-256 in CBC mode.",
    "Integrity and KDF": "HMAC-SHA-256 truncated to 64 bits; HKDF-SHA-256.",
    "Signatures": "Ed25519 on Megolm messages.",
    "Post-quantum": "None stated.",
    "Not checked": "Call primitives."
  }, [
    ["Matrix specification: Olm", "https://spec.matrix.org/v1.19/olm-megolm/olm/"],
    ["Matrix specification: Megolm", "https://spec.matrix.org/v1.19/olm-megolm/megolm/"]
  ]),
  wire: algo("MLS (RFC 9420)", "Cipher suite not confirmed", "partial", {
    "Protocol": "Messaging Layer Security for messages and calls.",
    "Cipher suite": "Wire pages checked do not name it.",
    "For reference": "The widely used baseline MLS suite is X25519, AES-128-GCM, SHA-256 and Ed25519. This is not confirmed as Wire's choice."
  }, [
    ["Wire: MLS general availability", "https://wire.com/en/blog/wire-mls-is-now-generally-available"],
    ["Wire documentation: MLS", "https://docs.wire.com/latest/understand/mls.html"],
    ["IANA: MLS cipher suites", "https://www.iana.org/assignments/mls"]
  ]),
  briar: algo("Bramble protocols", "XSalsa20-Poly1305 · X25519", "secondary", {
    "Protocol": "Bramble Handshake and Transport Protocols.",
    "Key agreement": "X25519.",
    "Message cipher": "XSalsa20.",
    "Integrity and KDF": "Poly1305; keyed BLAKE2b.",
    "Signatures": NOT_CONFIRMED,
    "Post-quantum": "None stated.",
    "Basis": "Search excerpts of the specification; the pages refused direct access."
  }, [["Briar: Bramble Transport Protocol", "https://code.briarproject.org/briar/briar-spec/-/blob/master/protocols/BTP.md"]]),
  deltachat: algo("OpenPGP (rPGP)", "Primitives not confirmed", "partial", {
    "Protocol": "A subset of OpenPGP, with Autocrypt and SecureJoin.",
    "Algorithms": "The project help page checked does not name them.",
    "Post-quantum": "Supported since May 2026 but not yet used for sending."
  }, [
    ["Delta Chat: help", "https://delta.chat/en/help"],
    ["Delta Chat blog, November 2026", "https://delta.chat/en/2026-11-07-pin-messages-and-multi-relay-onboarding"]
  ]),
  whatsapp: algo("Signal Protocol", "AES-256-CBC · Curve25519", "secondary", {
    "Protocol": "Signal Protocol, including for calls.",
    "Key agreement": "Curve25519.",
    "Message cipher": "AES-256 in CBC mode with a per-message key.",
    "Integrity": "HMAC-SHA256.",
    "Post-quantum": "Not documented for chat key exchange."
  }, [["WhatsApp: security whitepaper", "https://www.whatsapp.com/security/WhatsApp-Security-Whitepaper.pdf"]]),
  imessage: algo("Apple PQ3", "AES-256-CTR · P-256 + Kyber", "primary", {
    "Protocol": "PQ3.",
    "Key agreement": "ECDH on NIST P-256 plus Kyber (ML-KEM).",
    "Message cipher": "AES-CTR with a 256-bit key.",
    "Signatures": "ECDSA P-256 on each message.",
    "Post-quantum": "Kyber-1024 at session setup, Kyber-768 in the ongoing ratchet.",
    "Not checked": "FaceTime primitives."
  }, [["Apple Security: PQ3", "https://security.apple.com/blog/imessage-pq3/"]]),
  rcs: algo("MLS (RCS UP 3.0)", "Cipher suite not confirmed", "partial", {
    "Protocol": "Messaging Layer Security as profiled by RCS Universal Profile 3.0, when both sides support it.",
    "Cipher suite": NOT_CONFIRMED,
    "Fallback": "Unsupported conversations are not end-to-end encrypted."
  }, [["Apple: encrypted RCS in beta", "https://www.apple.com/newsroom/2026/05/end-to-end-encrypted-rcs-messaging-begins-rolling-out-today-in-beta/"]]),
  messenger: algo("Signal Protocol + Labyrinth", "Primitives not confirmed", "partial", {
    "Protocol": "Signal Protocol for messages and calls; Labyrinth for encrypted message storage.",
    "Algorithms": "Not checked against Meta's documents."
  }, [
    ["Meta Engineering: end-to-end security for Messenger", "https://engineering.fb.com/2023/12/06/security/building-end-to-end-security-for-messenger/"],
    ["Meta Engineering: Labyrinth 1.1", "https://engineering.fb.com/2026/05/11/security/labyrinth-1-1/"]
  ]),
  telegram: algo("MTProto 2.0", "AES-256-IGE · DH 2048", "secondary", {
    "Protocol": "MTProto 2.0. End-to-end only in Secret Chats; other chats are encrypted to Telegram's servers.",
    "Key agreement": "Diffie-Hellman with a 2048-bit key.",
    "Message cipher": "AES-256 in IGE mode.",
    "Integrity and KDF": "SHA-256 message key; SHA-1 remains in parts of key generation and fingerprints.",
    "Post-quantum": "None stated."
  }, [
    ["Telegram: Secret Chats", "https://core.telegram.org/api/end-to-end"],
    ["Telegram: MTProto description", "https://core.telegram.org/mtproto/description"]
  ]),
  viber: algo("Viber double ratchet", "Salsa20-128 · Curve25519", "secondary", {
    "Protocol": "Viber's own implementation of the double ratchet concept.",
    "Key agreement": "Curve25519.",
    "Message cipher": "Salsa20 with a one-time 128-bit key.",
    "Integrity and KDF": "HMAC-SHA256.",
    "Post-quantum": "None stated.",
    "Basis": "Search excerpts of copies of Viber's encryption overview."
  }, [["Viber: encryption overview", "https://www.viber.com/app/uploads/viber-encryption-overview.pdf"]]),
  line: algo("Letter Sealing v2", "AES-256-GCM · Curve25519", "secondary", {
    "Protocol": "Letter Sealing version 2.",
    "Key agreement": "ECDH over Curve25519.",
    "Message cipher": "AES-256-GCM.",
    "Post-quantum": "None stated.",
    "Warning": "2026 research reports serious integrity, authenticity and confidentiality weaknesses.",
    "Basis": "Search excerpt of LINE's whitepaper."
  }, [
    ["LINE: encryption whitepaper", "https://www.lycorp.co.jp/en/privacy-security/line-encryption-whitepaper-ver2.2.pdf"],
    ["LINE-Break: analysis of Letter Sealing", "https://eprint.iacr.org/2026/2649"]
  ]),
  kakao: algo("Secret Chat", "AES-CTR · RSA", "secondary", {
    "Protocol": "Opt-in Secret Chat. Standard chats are not end-to-end encrypted.",
    "Key exchange": "A shared secret encrypted with the recipient's RSA key.",
    "Message cipher": "AES in CTR mode; key size not confirmed.",
    "Forward secrecy": "A researcher reports none, because the RSA key pair is static."
  }, [["Researcher analysis of Secret Chat", "https://stulle123.github.io/posts/kakaotalk/secret-chat/"]]),
  wechat: algo("MMTLS (no E2EE)", "AES-CBC inner layer + MMTLS", "secondary", {
    "Protocol": "Custom MMTLS transport, modelled on TLS 1.3, around an inner business-layer encryption. The servers can read messages.",
    "Inner cipher": "AES in CBC mode.",
    "Assessment": "Citizen Lab found weaknesses compared with standard TLS."
  }, [["Citizen Lab: analysis of MMTLS", "https://citizenlab.ca/2024/10/should-we-chat-too-security-analysis-of-wechats-mmtls-encryption-protocol/"]]),
  instagram: algo("Transport only (no E2EE)", "Cipher not published", "partial", {
    "Protocol": "Encryption in transit and on Meta's servers since opt-in end-to-end encryption was removed.",
    "Algorithms": "No vendor statement of the cipher suites was found."
  }, [["MacRumors: encryption ends", "https://macrumors.com/2026/05/08/instagram-end-to-end-encryption/"]]),
  discord: algo("DAVE for calls only", "Calls: AES-128-GCM · P-256", "primary", {
    "Text messages": "Not end-to-end encrypted.",
    "Calls protocol": "DAVE, using MLS suite DHKEMP256_AES128GCM_SHA256_P256.",
    "Media cipher": "AES-128-GCM.",
    "Signatures": "ECDSA P-256.",
    "Post-quantum": "None stated."
  }, [["DAVE protocol specification", "https://daveprotocol.com/"]]),
  snapchat: algo("Not published", "Algorithms not confirmed", "partial", {
    "Snaps": "Third parties report end-to-end encryption for photo and video Snaps; the method was not confirmed.",
    "Text chats": "Not described as end-to-end encrypted."
  }, [["Proton: is Snapchat safe?", "https://proton.me/blog/is-snapchat-safe"]]),
  xchat: algo("X Chat", "Algorithms not confirmed", "partial", {
    "Protocol": "Advertised as end-to-end encrypted.",
    "Key storage": "Reporting says private keys are stored on X's servers behind a PIN.",
    "Forward secrecy": "Reported as absent.",
    "Algorithms": "X's help page refused access and no technical source was found."
  }, [["TechCrunch: X encrypted chat", "https://techcrunch.com/2025/09/05/x-is-now-offering-me-end-to-end-encrypted-chat-you-probably-shouldnt-trust-it-yet/"]]),
  tiktok: algo("Transport only (no E2EE)", "Cipher not published", "partial", {
    "Protocol": "TikTok says messages are encrypted in transit and at rest, without end-to-end encryption.",
    "Algorithms": "No vendor statement of the cipher suites was found."
  }, [["TechCrunch: no E2EE for TikTok DMs", "https://techcrunch.com/2026/03/04/tiktok-wont-add-end-to-end-encryption-to-direct-messages-report-says/"]]),
  teams: algo("TLS + SRTP", "TLS AES-256 · E2EE calls GCM", "primary", {
    "Chat": "TLS 1.2 or later with AES-256 in transit; no end-to-end encryption.",
    "Calls": "SRTP by default.",
    "End-to-end calls": "Optional, with DTLS key setup and GCM_AES_256 media encryption."
  }, [["Microsoft Learn: Teams encryption", "https://learn.microsoft.com/en-us/microsoftteams/teams-encryption"]]),
  slack: algo("TLS (no E2EE)", "TLS 1.2+ · AES-256", "secondary", {
    "In transit": "TLS 1.2 or higher, AES-256 and SHA-2 signatures.",
    "At rest": "FIPS 140-2 compliant encryption.",
    "End-to-end": "None."
  }, [["Slack: security", "https://slack.com/resources/why-use-slack/security-at-slack"]]),
  sms: algo("None", "No message encryption", "partial", {
    "Protocol": "SMS and MMS have no end-to-end encryption.",
    "In transit": "Any protection depends on each carrier network and radio link; no algorithm applies to the message itself."
  }, [])
};
