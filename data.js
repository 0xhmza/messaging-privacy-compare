/*
 * All comparison data lives here. Edit this file to update the page.
 *
 * Cell format: [status, short label, optional note]
 *   status: "y" yes · "p" partial, opt-in or caveated · "n" no
 *           "u" unclear or undocumented · "x" not applicable
 */
const UPDATED = "2026-11-30";

/*
 * weight: share of the security score. Weights add up to 100.
 * Features without a weight are privacy information and are not scored.
 * Column order on the page follows this list.
 */
const FEATURES = [
  { id: "location", weight: 6,  name: "Location timing",  help: "Resistance to estimating where you are by timing delivery receipts from senders in different places. Yes: published research lists no delivery receipt to time. Partial: limited to contacts, or protection inferred from the design and untested. Unclear: untested. No: the attack has been demonstrated." },
  { id: "e2ee",     weight: 22, name: "E2EE 1:1",         help: "One-to-one messages are end-to-end encrypted without changing any setting." },
  { id: "groups",   weight: 12, name: "E2EE groups",      help: "Private group messages are end-to-end encrypted." },
  { id: "calls",    weight: 10, name: "E2EE calls",       help: "Voice and video calls are end-to-end encrypted." },
  { id: "fs",       weight: 12, name: "Forward secrecy",  help: "A key stolen today cannot decrypt messages captured earlier." },
  { id: "pq",       weight: 8,  name: "Post-quantum",     help: "Message key exchange is protected against future quantum computers." },
  { id: "verify",   weight: 8,  name: "Verification",     help: "You can check that nobody has swapped your contact's encryption key." },
  { id: "backup",   weight: 8,  name: "Private backups",  help: "Cloud or server copies of your history cannot be read by the provider." },
  { id: "audit",    weight: 7,  name: "Audited",          help: "Published third-party audits or academic analysis of the current design." },
  { id: "open",     weight: 5,  name: "Open source",      help: "Source code is public. 'Partial' usually means the apps are open but the server is not." },
  { id: "vanish",   weight: 2,  name: "Disappearing",     help: "Messages can be set to delete themselves for everyone in the chat." },
  { id: "phone",    name: "No phone number",              help: "You can sign up without giving a phone number. Not scored." },
  { id: "meta",     name: "Low metadata",                 help: "The service is designed to learn little about who talks to whom. Editorial judgement, not scored." }
];

const y = (label, note) => ["y", label || "Yes", note];
const p = (label, note) => ["p", label || "Partial", note];
const n = (label, note) => ["n", label || "No", note];
const u = (label, note) => ["u", label || "Unclear", note];
const x = (label, note) => ["x", label || "N/A", note];

const APPS = [
  {
    id: "signal", name: "Signal", owner: "Signal Foundation (non-profit)", base: "United States", funding: "Donations, optional paid backups", type: "private",
    summary: "Strong defaults across the board. Needs a phone number, though usernames can hide it from contacts.",
    cells: {
      e2ee: y(), groups: y(), calls: y(),
      fs: y(), pq: y("Yes", "PQXDH key agreement plus the SPQR post-quantum ratchet, announced October 2025."),
      verify: y("Yes", "Safety numbers, plus automatic key verification with key transparency since August 2026."),
      backup: y("E2EE, opt-in"),
      phone: n("Required", "Usernames let you hide the number from the people you message."),
      meta: y("Minimal", "Published subpoena responses show account creation and last connection times."),
      vanish: y(), open: y("Apps + server"), audit: y()
    },
    sources: [
      ["Signal: post-quantum ratchets", "https://signal.org/blog/spqr/"],
      ["Help Net Security: automatic key verification", "https://www.helpnetsecurity.com/2026/08/12/signal-automatic-key-verification-feature/"],
      ["Signal: government requests", "https://signal.org/bigbrother"]
    ]
  },
  {
    id: "threema", name: "Threema", owner: "Threema (owned by Comitis Capital)", base: "Switzerland", funding: "Paid app and business licences", type: "private",
    summary: "Anonymous ID instead of a phone number. Paid. Post-quantum protection announced but not confirmed as shipped.",
    cells: {
      e2ee: y(), groups: y(), calls: y(),
      fs: p("Partial", "Provided by the Ibex protocol; coverage differs between chat types and clients."),
      pq: n("Planned", "Collaboration with IBM Research announced February 2026."),
      verify: y("Yes", "Verification levels with QR code scanning."),
      backup: y("Encrypted"),
      phone: y("Not needed"), meta: y("Minimal"),
      vanish: p("Local only", "Automatic clean-up removes old messages on your own device."),
      open: p("Apps only"), audit: y("Yes", "Includes Cure53 audits in 2020 and 2024.")
    },
    sources: [
      ["Threema: code audits", "https://threema.com/en/faq/code-audit"],
      ["Threema and IBM Research", "https://threema.com/en/blog/quantum-secure-future"],
      ["Heise: Comitis Capital acquires Threema", "https://www.heise.de/en/news/Comitis-Capital-acquires-Threema-11138748.html"]
    ]
  },
  {
    id: "simplex", name: "SimpleX Chat", owner: "SimpleX Chat", base: "United Kingdom", funding: "Donations and investment", type: "private",
    summary: "No user identifiers at all. Excellent metadata design; smaller network and a less familiar setup.",
    cells: {
      e2ee: y(), groups: y(), calls: y(),
      fs: y(), pq: p("Direct chats", "Quantum-resistant ratchet in one-to-one chats; group coverage is more limited."),
      verify: y(), backup: x("Local export", "No provider cloud backup; you export an encrypted database yourself."),
      phone: y("No identifier"), meta: y("Minimal"), vanish: y(),
      open: y("Apps + server"), audit: y("Yes", "Trail of Bits reviews; the newest ones found predate 2026.")
    },
    sources: [
      ["Help Net Security: SimpleX showcase", "https://www.helpnetsecurity.com/2026/04/29/product-showcase-simplex-chat-secure-messaging/"],
      ["Wikipedia: SimpleX Chat", "https://en.wikipedia.org/wiki/SimpleX_Chat"]
    ]
  },
  {
    id: "session", name: "Session", owner: "Session Technology Foundation", base: "Switzerland", funding: "Donations and a paid Pro tier", type: "private",
    summary: "No phone number and onion routing, but forward secrecy is still not in released apps and funding is fragile.",
    cells: {
      e2ee: y(), groups: y(), calls: p("Beta"),
      fs: n("Not yet", "Protocol V2 adds it; as of October 2026 it was in the shared library, not the released apps."),
      pq: n("Not yet", "Also part of Protocol V2."),
      verify: p("ID based", "The Session ID is the public key, so check it through a trusted channel."),
      backup: x("None", "Recovery phrase restores the account."),
      phone: y("Not needed"), meta: y("Minimal", "Onion-routed through a decentralised node network."), vanish: y(),
      open: y("Apps + server"), audit: p("Older", "Audit predates the planned protocol change.")
    },
    sources: [
      ["Session: Octant privacy round", "https://getsession.org/blog/session-octant-privacy-round"],
      ["PiunikaWeb: funding crisis", "https://piunikaweb.com/2026/04/10/session-app-shutdown-funding-crisis/"]
    ]
  },
  {
    id: "element", name: "Element (Matrix)", owner: "Element; open Matrix network", base: "United Kingdom", funding: "Business services", type: "private",
    summary: "Federated and self-hostable. Content is encrypted in private chats, but homeservers see considerable metadata.",
    cells: {
      e2ee: y(), groups: p("Private rooms", "Public rooms are generally not encrypted."), calls: y(),
      fs: p("Partial", "Session ratcheting allows history sharing and key backup, which weakens it."),
      pq: n(), verify: y("Yes", "Device verification; enforcement for unverified devices was scheduled for October 2026."),
      backup: y("Encrypted key backup"), phone: y("Not needed"),
      meta: n("Server sees it", "Room membership and timing are visible to participating homeservers."),
      vanish: u("Limited", "Depends on client and server retention settings."),
      open: y("Apps + server"), audit: y("Yes")
    },
    sources: [
      ["Element: end-to-end encryption", "https://element.io/features/end-to-end-encryption"],
      ["Element: device verification", "https://element.io/blog/verifying-your-devices-is-becoming-mandatory-2/"]
    ]
  },
  {
    id: "wire", name: "Wire", owner: "Wire Group", base: "Switzerland / Germany", funding: "Business subscriptions", type: "private",
    summary: "Business-focused, uses the MLS standard for all chats. Account details are visible to the provider.",
    cells: {
      e2ee: y(), groups: y(), calls: y(), fs: y(),
      pq: u("Not confirmed", "No confirmation found of post-quantum MLS suites in production."),
      verify: y(), backup: p("Manual export"), phone: y("Email sign-up"),
      meta: p("Moderate"), vanish: y(), open: y("Apps + server"), audit: y()
    },
    sources: [
      ["Wire: MLS general availability", "https://wire.com/en/blog/wire-mls-is-now-generally-available"],
      ["Wire: Messaging Layer Security", "https://wire.com/en/messaging-layer-security"]
    ]
  },
  {
    id: "briar", name: "Briar", owner: "Briar Project", base: "Open-source project", funding: "Grants and donations", type: "private",
    summary: "Peer-to-peer over Tor, Wi-Fi or Bluetooth, with no central server. Mostly Android and less convenient.",
    cells: {
      e2ee: y(), groups: y(), calls: x("No calls"), fs: y(), pq: n(),
      verify: y("Yes", "Contacts are added in person or by exchanging links."),
      backup: x("None"), phone: y("Not needed"), meta: y("Minimal"), vanish: y(),
      open: y(), audit: p("Older", "Cure53 audit from 2017.")
    },
    sources: [["PrivacyTools: Briar review", "https://privacytools.io/app/briar"]]
  },
  {
    id: "deltachat", name: "Delta Chat", owner: "Delta Chat project", base: "Germany", funding: "Grants and donations", type: "private",
    summary: "Encrypted chat over email-style relays, now without unencrypted email. Forward secrecy is still in progress.",
    cells: {
      e2ee: y("Yes", "Unencrypted email support was dropped in late 2026."), groups: y(), calls: y("Yes", "Native calls added in 2026."),
      fs: n("Not yet", "Planned with Autocrypt v2."),
      pq: p("Receive only", "Supported since May 2026 but not yet used for sending, per the November 2026 project blog."),
      verify: y("QR codes"), backup: y("Local, encrypted"), phone: y("Not needed"),
      meta: p("Relay sees some"), vanish: y(), open: y("Apps + server"),
      audit: p("Partial", "Earlier components audited; none found for the new post-quantum work.")
    },
    sources: [
      ["Delta Chat blog, November 2026", "https://delta.chat/en/2026-11-07-pin-messages-and-multi-relay-onboarding"],
      ["Delta Chat FAQ", "https://delta.chat/en/help"]
    ]
  },
  {
    id: "whatsapp", name: "WhatsApp", owner: "Meta", base: "United States", funding: "Business messaging and ads", type: "mainstream",
    summary: "Message content is encrypted by default, but Meta collects substantial metadata.",
    cells: {
      e2ee: y(), groups: y(), calls: y(), fs: y(),
      pq: u("Not documented", "No official description of post-quantum chat key exchange was found."),
      verify: y("Yes", "Security codes and key transparency."),
      backup: p("Opt-in", "End-to-end encrypted backups must be switched on; passkeys can unlock them."),
      phone: n("Required", "Usernames, rolling out since mid-2026, hide the number from new contacts but not from Meta."),
      meta: n("Extensive"), vanish: y(), open: n(), audit: p("Partial")
    },
    sources: [
      ["Meta: reserving usernames", "https://about.fb.com/news/2026/06/its-time-to-reserve-your-whatsapp-username/"],
      ["WhatsApp: encrypted backups", "https://faq.whatsapp.com/490592613091019/?cms_platform=android"]
    ]
  },
  {
    id: "imessage", name: "Apple iMessage", owner: "Apple", base: "United States", funding: "Hardware and services", type: "mainstream",
    summary: "Excellent cryptography between Apple devices. Enable Advanced Data Protection so backups are covered too.",
    cells: {
      e2ee: y("Apple to Apple", "Fallback SMS/MMS is not encrypted. See the RCS entry for Android contacts."),
      groups: y("Apple only"), calls: y("FaceTime"), fs: y(), pq: y("PQ3"),
      verify: p("Opt-in", "Contact Key Verification."),
      backup: p("Opt-in", "Needs Advanced Data Protection, which new UK users cannot enable."),
      phone: y("Apple Account"), meta: p("Moderate"),
      vanish: n("No", "Auto-delete settings only affect your own devices."),
      open: n(), audit: p("Protocol", "PQ3 has had external formal analysis.")
    },
    sources: [
      ["Apple Security: PQ3", "https://security.apple.com/blog/imessage-pq3/"],
      ["Apple Security: Contact Key Verification", "https://security.apple.com/blog/imessage-contact-key-verification/"],
      ["Apple: Advanced Data Protection in the UK", "https://support.apple.com/122234"]
    ]
  },
  {
    id: "rcs", name: "RCS (Google Messages)", owner: "Google; carriers", base: "United States", funding: "Platform services", type: "mainstream",
    summary: "Encrypted when both sides support it. iPhone-Android encryption launched in beta in May 2026. Check for the lock icon.",
    cells: {
      e2ee: p("When supported", "Falls back to unencrypted RCS or SMS if either side or the carrier lacks support."),
      groups: p("When supported", "Google documents group encryption when everyone uses Google Messages with RCS."),
      calls: x("No calls"), fs: y(), pq: n(), verify: p("Limited"),
      backup: u("Depends", "Depends on device backup settings."),
      phone: n("Required"), meta: n("Carrier + Google"), vanish: n(), open: n(),
      audit: p("Standard", "MLS is a public IETF standard; the apps are closed.")
    },
    sources: [
      ["Apple: encrypted RCS in beta", "https://www.apple.com/newsroom/2026/05/end-to-end-encrypted-rcs-messaging-begins-rolling-out-today-in-beta/"],
      ["Google: encryption in Messages", "https://support.google.com/messages/answer/10252671?hl=en"]
    ]
  },
  {
    id: "messenger", name: "Facebook Messenger", owner: "Meta", base: "United States", funding: "Ads", type: "mainstream",
    summary: "Personal one-to-one chats and calls are encrypted by default. Verify group chats individually.",
    cells: {
      e2ee: y(), groups: u("Check chat", "Sources found were from 2024 and describe group encryption as opt-in at that time."),
      calls: y("1:1"), fs: p("Partial", "Server-side secure storage keeps recoverable history."), pq: u("Not documented"),
      verify: p("Key check"), backup: y("Secure storage", "Encrypted, unlocked with a PIN or cloud-held key."),
      phone: y("Meta account"), meta: n("Extensive"), vanish: y(), open: n(), audit: p("Partial")
    },
    sources: [
      ["Meta: encryption on Messenger", "https://about.fb.com/news/2024/03/end-to-end-encryption-on-messenger-explained/"],
      ["Meta Engineering: Labyrinth 1.1", "https://engineering.fb.com/2026/05/11/security/labyrinth-1-1/"]
    ]
  },
  {
    id: "telegram", name: "Telegram", owner: "Telegram (Pavel Durov)", base: "United Arab Emirates", funding: "Premium and ads", type: "mainstream",
    summary: "Normal chats, groups and channels are readable by Telegram. Only manually started Secret Chats are end-to-end encrypted.",
    cells: {
      e2ee: p("Secret Chats only"), groups: n(), calls: y(),
      fs: p("Secret Chats"), pq: n(), verify: p("Secret Chats and calls"),
      backup: n("Cloud readable", "Cloud chats are stored on Telegram servers under keys Telegram controls."),
      phone: n("Required", "Anonymous numbers can be bought; usernames hide the number from contacts."),
      meta: n("Extensive", "Policy allows disclosing IP address and phone number under valid legal orders."),
      vanish: y(), open: p("Apps only"), audit: p("Protocol", "MTProto has had academic analysis.")
    },
    sources: [
      ["Telegram privacy policy", "https://telegram.org/privacy"],
      ["Tech.co: user data disclosure", "https://tech.co/news/telegram-share-user-data"]
    ]
  },
  {
    id: "viber", name: "Viber", owner: "Rakuten", base: "Luxembourg / Japan", funding: "Ads and paid services", type: "mainstream",
    summary: "Private chats and calls are encrypted by default. Closed source and ad-supported.",
    cells: {
      e2ee: y(), groups: y("Private groups", "Public communities are not covered."), calls: y(), fs: u(), pq: n("None announced"),
      verify: y(), backup: u("Check settings", "Operating-system backups fall outside Viber's encryption."),
      phone: n("Required"), meta: n("Extensive"), vanish: y(), open: n(), audit: u("None found")
    },
    sources: [["Viber privacy policy, March 2026", "https://www.viber.com/app/uploads/Viber-Privacy-Policy-EN-March-2026.pdf"]]
  },
  {
    id: "line", name: "LINE", owner: "LY Corporation", base: "Japan", funding: "Ads and services", type: "mainstream",
    summary: "Has default encryption (Letter Sealing), but 2026 research found serious weaknesses in it.",
    cells: {
      e2ee: p("Flawed", "A 2026 academic analysis describes integrity attacks that LINE confirmed as valid."),
      groups: p("Limited"), calls: y(), fs: n(), pq: n(), verify: p("Key check"), backup: u(),
      phone: n("Required"), meta: n("Extensive"), vanish: u(), open: n(),
      audit: p("Critical findings")
    },
    sources: [
      ["LINE-Break: analysis of Letter Sealing", "https://eprint.iacr.org/2026/2649"],
      ["LINE encryption whitepaper", "https://scdn.line-apps.com/stf/linecorp/en/csr/line-encryption-whitepaper-ver2.1.pdf"]
    ]
  },
  {
    id: "kakao", name: "KakaoTalk", owner: "Kakao", base: "South Korea", funding: "Ads and services", type: "mainstream",
    summary: "Standard chats are not end-to-end encrypted; you must open a separate Secret Chat.",
    cells: {
      e2ee: p("Secret Chat only"), groups: p("Secret Chat only"), calls: n(), fs: u(), pq: n(), verify: u(),
      backup: n(), phone: n("Required"), meta: n("Extensive"), vanish: u(), open: n(), audit: u("None found")
    },
    sources: [["Kakao help: Secret Chat", "https://cs.kakao.com/helps_html/1073183435?locale=en"]]
  },
  {
    id: "wechat", name: "WeChat", owner: "Tencent", base: "China", funding: "Payments, ads and services", type: "mainstream",
    summary: "No end-to-end encryption. Assume the operator, and authorities, can access content.",
    cells: {
      e2ee: n(), groups: n(), calls: n(), fs: n("No E2EE"), pq: n(), verify: n(), backup: n(),
      phone: n("Required"), meta: n("Extensive"), vanish: n(), open: n(), audit: p("Critical findings")
    },
    sources: [["Surfshark: WeChat risks", "https://surfshark.com/blog/is-wechat-safe"]]
  },
  {
    id: "instagram", name: "Instagram DMs", owner: "Meta", base: "United States", funding: "Ads", type: "social",
    summary: "Meta removed end-to-end encrypted DMs on May 8, 2026.",
    cells: {
      e2ee: n("Removed", "Opt-in encryption was discontinued on May 8, 2026."), groups: n(), calls: n(), fs: n(), pq: n(),
      verify: n(), backup: n(), phone: y("Email works"), meta: n("Extensive"), vanish: p("Vanish options"),
      open: n(), audit: n()
    },
    sources: [
      ["MacRumors: encryption ends", "https://macrumors.com/2026/05/08/instagram-end-to-end-encryption/"],
      ["Help Net Security: reaction", "https://www.helpnetsecurity.com/2026/05/11/instagram-messaging-end-to-end-encryption-removed/"]
    ]
  },
  {
    id: "discord", name: "Discord", owner: "Discord", base: "United States", funding: "Subscriptions and ads", type: "social",
    summary: "Calls are end-to-end encrypted; text messages are not.",
    cells: {
      e2ee: n(), groups: n(), calls: y("Yes", "DAVE protocol, default since March 2026. Stage channels are excluded."),
      fs: p("Calls only"), pq: n(), verify: p("Calls only"), backup: n("Server readable"),
      phone: p("Sometimes", "Email sign-up works, but some servers or checks ask for a phone."),
      meta: n("Extensive"), vanish: n(), open: p("DAVE only"), audit: p("Calls", "DAVE was reviewed by Trail of Bits.")
    },
    sources: [
      ["Discord: calls are end-to-end encrypted", "https://discord.com/blog/every-voice-and-video-call-on-discord-is-now-end-to-end-encrypted"],
      ["TechRepublic: calls but not text", "https://www.techrepublic.com/article/news-discord-dave-end-to-end-encryption/"]
    ]
  },
  {
    id: "snapchat", name: "Snapchat", owner: "Snap", base: "United States", funding: "Ads and subscriptions", type: "social",
    summary: "Disappearing by default is not the same as private. Text chats are not described as end-to-end encrypted.",
    cells: {
      e2ee: p("Snaps only?", "Third parties report photo and video Snaps are encrypted; no current official confirmation was found. Text chats are not."),
      groups: n(), calls: u(), fs: u(), pq: n(), verify: n(), backup: n("Server readable"),
      phone: p("Email or phone"), meta: n("Extensive"), vanish: y("Default"), open: n(), audit: u("None found")
    },
    sources: [
      ["Proton: is Snapchat safe?", "https://proton.me/blog/is-snapchat-safe"],
      ["Snap privacy by product", "https://snap.com/privacy/privacy-by-product"]
    ]
  },
  {
    id: "xchat", name: "X Chat", owner: "X", base: "United States", funding: "Ads and subscriptions", type: "social",
    summary: "Advertised as encrypted, but researchers criticise how keys are stored and the lack of forward secrecy.",
    cells: {
      e2ee: p("Disputed", "Private keys are stored on X's servers behind a short PIN."),
      groups: p("Disputed"), calls: u(), fs: n(), pq: n(),
      verify: u("Limited", "2025 reporting found no way to compare safety numbers."),
      backup: p("Keys on X"), phone: y("X account"), meta: n("Extensive"), vanish: y(), open: n(),
      audit: p("Critical findings")
    },
    sources: [
      ["TechCrunch: X encrypted chat", "https://techcrunch.com/2025/09/05/x-is-now-offering-me-end-to-end-encrypted-chat-you-probably-shouldnt-trust-it-yet/"],
      ["CyberInsider: standalone app concerns", "https://cyberinsider.com/xchat-launches-standalone-ios-app-as-security-concerns-remain/"]
    ]
  },
  {
    id: "tiktok", name: "TikTok DMs", owner: "TikTok / ByteDance (separate US entity)", base: "Varies by region", funding: "Ads", type: "social",
    summary: "TikTok said in March 2026 that it will not add end-to-end encryption.",
    cells: {
      e2ee: n(), groups: n(), calls: x(), fs: n(), pq: n(), verify: n(), backup: n("Server readable"),
      phone: y("Email works"), meta: n("Extensive"), vanish: u(), open: n(), audit: n()
    },
    sources: [["TechCrunch: no E2EE for TikTok DMs", "https://techcrunch.com/2026/03/04/tiktok-wont-add-end-to-end-encryption-to-direct-messages-report-says/"]]
  },
  {
    id: "teams", name: "Microsoft Teams", owner: "Microsoft", base: "United States", funding: "Subscriptions", type: "work",
    summary: "Chat is encrypted in transit and at rest, not end to end. Your organisation can access it.",
    cells: {
      e2ee: n(), groups: n(), calls: p("Opt-in", "Available for one-to-one calls and specially configured meetings."),
      fs: n("No E2EE chat"), pq: u(), verify: p("Calls only"), backup: n("Admin readable"),
      phone: y("Account"), meta: n("Admin visible"), vanish: u("Retention policy"), open: n(), audit: u("Compliance only")
    },
    sources: [["Microsoft Learn: Teams encryption", "https://learn.microsoft.com/en-us/microsoftteams/teams-encryption"]]
  },
  {
    id: "slack", name: "Slack", owner: "Salesforce", base: "United States", funding: "Subscriptions", type: "work",
    summary: "No end-to-end encryption. Customer-managed keys give the organisation control, not individual users.",
    cells: {
      e2ee: n(), groups: n(), calls: n(), fs: n("No E2EE"), pq: u(), verify: n(), backup: n("Admin readable"),
      phone: y("Email"), meta: n("Admin visible"), vanish: n("Retention policy"), open: n(), audit: u("Compliance only")
    },
    sources: [["Slack: Enterprise Key Management", "https://slack.com/blog/transformation/introduction-enterprise-key-management-for-security"]]
  },
  {
    id: "sms", name: "SMS / MMS", owner: "Mobile carriers", base: "Your carrier's country", funding: "Phone plans", type: "mainstream",
    summary: "The unencrypted baseline. Avoid it for anything sensitive.",
    cells: {
      e2ee: n(), groups: n(), calls: x(), fs: n(), pq: n(), verify: n(), backup: u("Depends on phone"),
      phone: n("Required"), meta: n("Carrier sees all"), vanish: n(), open: n(), audit: n()
    },
    sources: [["Apple: encrypted RCS in beta (context)", "https://www.apple.com/newsroom/2026/05/end-to-end-encrypted-rcs-messaging-begins-rolling-out-today-in-beta/"]]
  }
];

/* ---- Location exposure through delivery-receipt timing ---------------- */
const HOPE = ["Hope of Delivery: location from receipt timing", "https://arxiv.org/abs/2210.10523"];
const WHISPER = ["Careless Whisper: silent delivery receipts", "https://arxiv.org/abs/2411.11194"];

/* First item is the cell; any further items are the research behind it. */
const DEMONSTRATED = "A 2022 study told receiver locations apart by delivery timing between contacts. Later work probed users knowing only their phone number. Delivery receipts cannot be turned off, and no confirmed fix was found.";

const LOCATION = {
  signal:    [n("Demonstrated", DEMONSTRATED), HOPE, WHISPER],
  whatsapp:  [n("Demonstrated", `${DEMONSTRATED} Against strangers, turn on Privacy > Advanced > Block unknown account messages.`), HOPE, WHISPER],
  threema:   [p("Contacts only", "Location inference was demonstrated between contacts in 2022. Later work found that Threema restricts receipts, which hinders probing by strangers."), HOPE, WHISPER],
  telegram:  [y("No receipt", "A published survey lists no delivery receipts. Read status still shows when a chat is opened, and peer-to-peer calls can expose your IP address unless restricted."), WHISPER],
  line:      [y("No receipt", "A published survey lists no delivery receipts."), WHISPER],
  instagram: [y("No receipt", "A published survey lists no delivery receipts."), WHISPER],
  tiktok:    [y("No receipt", "A published survey lists no delivery receipts."), WHISPER],
  messenger: [u("Untested", "Sends delivery receipts according to a published survey. Location inference was not tested."), WHISPER],
  viber:     [u("Untested", "Sends delivery receipts according to a published survey. Location inference was not tested."), WHISPER],
  snapchat:  [u("Untested", "Sends delivery receipts according to a published survey. Location inference was not tested."), WHISPER],
  imessage:  [u("Untested", "Shows a Delivered status that could be timed in principle. No study of location inference was found.")],
  rcs:       [u("Untested", "No study of location inference was found.")],
  wire:      [u("Untested", "No study of location inference was found.")],
  kakao:     [u("Untested", "No study of location inference was found.")],
  xchat:     [u("Untested", "No study of location inference was found.")],
  simplex:   [p("Inferred", "Delivery receipts can be switched off and messages can pass through two relays. Not tested. Switch receipts off for sensitive contacts.")],
  session:   [p("Inferred", "Onion routing adds variable delay that should blur location. Not tested.")],
  briar:     [p("Inferred", "Tor adds variable delay. Delivery over Bluetooth or local Wi-Fi itself implies proximity. Not tested.")],
  element:   [p("Inferred", "No delivery receipt from the recipient's device as far as known. Not tested.")],
  deltachat: [p("Inferred", "Relies on read receipts, which can be switched off. Not tested.")],
  discord:   [p("Inferred", "No delivery receipt as far as known. Not tested.")],
  teams:     [p("Inferred", "Read status only as far as known, subject to organisation settings. Not tested.")],
  slack:     [p("Inferred", "No delivery receipt as far as known. Not tested.")],
  wechat:    [p("Inferred", "No delivery receipt as far as known. Not tested. The operator can still see your network address.")],
  sms:       [n("Demonstrated", "Research on SMS delivery reports showed that a recipient's location can be inferred from timing."),
    ["BleepingComputer: SMS delivery report study", "https://www.bleepingcomputer.com/news/security/sms-delivery-reports-can-be-used-to-infer-recipients-location/"]]
};

/* ---- Where the servers are -------------------------------------------- */
const ZONES = { us: "United States", eu: "Europe incl. Switzerland", asia: "Asia", self: "Self-chosen or decentralised", other: "Global, carrier or unconfirmed" };

/* An entry with a source is shown as "sourced", otherwise "unconfirmed". */
const server = (label, zones, detail, source) => ({ label, zones, detail, source });

const SERVERS = {
  signal:    server("US", ["us"], "Cloud hosting including Amazon Web Services, under US law.", ["Proton: WhatsApp alternatives (German)", "https://proton.me/blog/de/whatsapp-alternatives"]),
  threema:   server("Switzerland", ["eu"], "Company-run servers at two sites in Switzerland (vendor statement).", ["Threema: server location", "https://threema.com/en/faq/server_location"]),
  simplex:   server("Self-chosen", ["self"], "Preset relays run by SimpleX Chat and Flux, or your own. Relay countries were not confirmed."),
  session:   server("Decentralised", ["self"], "Community-run nodes."),
  element:   server("Self-chosen", ["self"], "Whichever homeservers you and your contacts use. The location of matrix.org was not confirmed."),
  wire:      server("EU", ["eu"], "Understood to be hosted in the EU (Germany and Ireland). Organisations can self-host."),
  briar:     server("No servers", ["self"], "Devices connect directly or through the Tor network."),
  deltachat: server("Self-chosen", ["self"], "Whichever relays you and your contacts use."),
  whatsapp:  server("US + global", ["us", "other"], "Meta's global infrastructure, including US data centres.", ["WhatsApp privacy policy", "https://www.whatsapp.com/legal/privacy-policy"]),
  imessage:  server("US + global, China", ["us", "asia", "other"], "Accounts set to mainland China have iCloud data, including backups, operated by GCBD in China. Other accounts use Apple's global infrastructure.", ["Apple: iCloud in China mainland", "https://support.apple.com/HT208352"]),
  rcs:       server("Carrier + Google", ["other"], "Your carrier's infrastructure and Google's global network."),
  messenger: server("US + global", ["us", "other"], "Meta's global infrastructure."),
  telegram:  server("NL for EEA/UK", ["eu", "other"], "Data of EEA and UK sign-ups is stored in the Netherlands. The policy says keys are split across several jurisdictions.", ["Telegram privacy policy", "https://telegram.org/privacy"]),
  viber:     server("Unconfirmed", ["other"], "The EU data controller is in Luxembourg. Server locations were not confirmed."),
  line:      server("Japan", ["asia"], "A 2021 report said some data had been processed in China and stored in South Korea. Current locations were not confirmed.", ["The Register: LINE data governance", "https://www.theregister.com/2021/10/19/line_data_governance_report/"]),
  kakao:     server("South Korea", ["asia"], "Assumed from the operator's home market."),
  wechat:    server("Singapore, HK, China", ["asia"], "International users: Singapore and Hong Kong. Mainland China accounts are served from China.", ["WeChat privacy policy", "https://www.wechat.com/en/privacy_policy"]),
  instagram: server("US + global", ["us", "other"], "Meta's global infrastructure."),
  discord:   server("US + others", ["us", "other"], "Processed and stored in the United States, and possibly elsewhere.", ["Discord privacy policy", "https://discord.com/privacy"]),
  snapchat:  server("US", ["us"], "Assumed from the operator's base."),
  xchat:     server("US", ["us"], "Assumed from the operator's base."),
  tiktok:    server("US, EU, other", ["us", "eu", "other"], "US user data is held in Oracle's US cloud. A European data enclave has been reported. Other regions vary.", ["Hypebeast: TikTok US joint venture", "https://hypebeast.com/2026/1/tiktok-usds-joint-venture-puts-u-s-user-data-in-oracle-cloud"]),
  teams:     server("Tenant region", ["us", "eu", "other"], "Depends on the organisation's data residency. An EU boundary exists for EU customers.", ["InfoQ: Microsoft data residency", "https://www.infoq.com/news/2025/11/data-residency-azure-local"]),
  slack:     server("US by default", ["us", "other"], "United States unless a paid plan selects another region. Some data may stay outside that region.", ["Slack: data residency", "https://slack.com/blog/news/introducing-data-residency-for-slack"]),
  sms:       server("Carrier's country", ["other"], "Handled by the sending and receiving carriers.")
};

for (const app of APPS) {
  const [cell, ...research] = LOCATION[app.id];
  app.cells.location = cell;
  app.locationSources = research;
  app.server = SERVERS[app.id];
}
