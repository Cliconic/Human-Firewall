import type { AcademyLesson } from "@/lib/types";
import { SOURCES } from "./sources";

/**
 * HumanFirewall Academy lessons (v0.1). Original content.
 * Content uses a tiny markdown subset rendered by components/academy/LessonContent:
 *   "## Heading", blank-line-separated paragraphs, "- " bullet lists,
 *   "> " callouts, "**bold**", and "Example:" paragraphs (rendered as example cards).
 */
export const lessons: AcademyLesson[] = [
  {
    id: "how-digital-deception-works",
    title: "How Digital Deception Works",
    description: "The basic anatomy of a deceptive message — and why smart, careful people still fall for them.",
    skillTags: ["context-evaluation", "urgency", "authority"],
    difficulty: "beginner",
    estimatedMinutes: 6,
    diagram: "deception-anatomy",
    nextLessonId: "verifying-sender-identity",
    learningObjectives: [
      "Describe the three ingredients most deceptive messages share",
      "Explain why falling for a scam is not a sign of low intelligence",
      "Understand why the goal is better judgment, not more suspicion",
    ],
    content: `## Deception targets decisions, not computers

Most digital scams don't break into computers. They persuade a person to do something: click a link, type a password, send money, or share a code. Security professionals call this social engineering. The "vulnerability" being exploited is the ordinary way people make quick decisions.

That's good news, because decisions can be practiced.

## The three ingredients

Nearly every deceptive message combines three things:

- **A believable disguise.** The message borrows the identity of someone you trust: your employer, your bank, a delivery company, a family member.
- **A reason to act now.** A deadline, a threat, a prize, or an emergency gives you a reason to skip your usual checks.
- **A specific action.** There is always something the sender needs you to do — and that action is where the harm happens.

> If you can identify the action a message wants you to take, you can ask the most useful question in security: "What would happen if this message were fake and I did it anyway?"

## Why careful people get caught

People who fall for scams are not careless or unintelligent. Deceptive messages are designed to arrive when we're busy, to look like the hundreds of real messages we handle every week, and to trigger fast, automatic responses. Psychologists often describe two modes of thinking: a fast, intuitive mode that handles routine tasks, and a slower, deliberate mode that checks details. Scams try to keep you in the fast mode.

Example: A message that says "Your account will be closed in 24 hours" isn't trying to inform you. It's trying to make the cost of pausing feel higher than the cost of acting.

## The goal is discrimination, not suspicion

It's tempting to think the safest person is the one who trusts nothing. But treating every message as an attack has real costs: missed paychecks, ignored security alerts, frustrated colleagues, and eventually alarm fatigue, where people stop paying attention altogether.

HumanFirewall's goal is to help you tell the difference — to trust real messages appropriately and catch fake ones reliably. In the language of decision science, we want to improve your discrimination, not just shift your bias toward saying "suspicious."

## A simple habit

When a message asks you to do something, pause and check three things:

- Who is this really from?
- Does this fit what I already know?
- Can I confirm it another way?

The rest of the Academy explores each of these in depth.`,
    takeaways: [
      "Deceptive messages combine a disguise, a reason to hurry, and a specific action.",
      "Falling for a well-made scam is a normal human outcome, not a personal failing.",
      "The goal is to tell real from fake more accurately, not to distrust everything.",
    ],
    sources: [SOURCES.ftcPhishing, SOURCES.cisaSow, SOURCES.nistPhishScale],
    researchTodos: [
      "Add a verified citation for dual-process accounts of judgment (e.g., Kahneman, 2011) with a stable URL.",
    ],
  },
  {
    id: "verifying-sender-identity",
    title: "Verifying Sender Identity",
    description: "Display names lie. Learn to read the address behind them and spot lookalike domains.",
    skillTags: ["sender-verification"],
    difficulty: "beginner",
    estimatedMinutes: 7,
    nextLessonId: "understanding-links",
    learningObjectives: [
      "Distinguish a display name from an email address",
      "Identify the domain in an email address",
      "Recognize common lookalike domain techniques",
    ],
    content: `## The name is not the sender

Every email has two parts in the "From" line: a display name ("Priya Natarajan") and an address (priya.natarajan@brightline.example). The display name can be set to anything by whoever sends the message. Only the address — and especially the domain after the @ — carries meaningful information.

On phones, many mail apps show only the display name. Tapping or expanding the sender reveals the address.

## Find the domain

The domain is everything after the @ sign. For organizations, it usually matches their website.

- dana.okafor@**brightline.example** — Brightline's real domain
- billing@**corvidprint.example** — the vendor's real domain
- priya.natarajan.office@**mailbox.example** — a free webmail account anyone can create

## Lookalike techniques

Attackers rarely use the real domain (it's often technically protected). Instead they register something close:

- **Added words:** brightline-helpdesk.example, brightline-benefits.example
- **Character swaps:** corvidprlnt.example (an l instead of an i), or "rn" in place of "m"
- **Different endings:** brightline.example.co or brightline-example.net
- **Free webmail:** a real person's name on a public email service

Example: When reading quickly, "corvidprlnt" and "corvidprint" look nearly identical. Our brains read whole word shapes and autocorrect small differences. Slowing down and reading letter by letter, especially for any message involving money, catches these.

## A correct address isn't a guarantee

If an attacker takes over a real account, messages come from the genuine address. A correct sender rules out impersonation — it doesn't rule out compromise. If a familiar contact makes an unusual request, especially one involving sign-ins or money, confirm it through another channel.

> Sender verification answers "Is this address who it claims to be?" Independent verification answers "Did this person actually send this request?"

## Practice routine

- Expand the sender and read the full address.
- Compare the domain, character by character, with one you know is real (from a past email or the organization's website).
- Ask whether this person would normally write to you from this address.`,
    takeaways: [
      "Display names are chosen by the sender; the domain is what matters.",
      "Lookalikes add words, swap characters, or change endings.",
      "A real address can still send a malicious message if the account is compromised.",
    ],
    sources: [SOURCES.ftcPhishing, SOURCES.nistPhishScale, SOURCES.cisaSow],
  },
  {
    id: "understanding-links",
    title: "Understanding Links and Destinations",
    description: "The words on a button and the place it goes can be completely different. Learn to read a URL right to left.",
    skillTags: ["link-inspection"],
    difficulty: "intermediate",
    estimatedMinutes: 8,
    diagram: "url-anatomy",
    nextLessonId: "decisions-under-time-pressure",
    learningObjectives: [
      "Inspect a link's destination without opening it",
      "Identify the registered domain within a URL",
      "Recognize subdomain and lookalike tricks",
    ],
    content: `## Labels and destinations

A link has two parts: the text you see ("Review direct deposit") and the address it actually opens. These are completely independent. Anyone can write any label on any link.

On a computer, hovering over a link usually shows the destination in the corner of the screen. On a phone, pressing and holding a link often previews it. In the HumanFirewall simulator, use the inspect control to reveal a link's destination safely.

## Read the domain from right to left

A web address like https://benefits.brightline.example/enrollment has a structure:

- **https://** — the protocol. The "s" means the connection is encrypted, but it says nothing about who runs the site. Fake sites use https too.
- **benefits.brightline.example** — the hostname. The part that matters most is the registered domain: the name just before the ending. Here, that's **brightline.example**.
- **/enrollment** — the path: which page on that site.

The owner of a registered domain can put any words to its left. That's the trick behind addresses like:

Example: https://brightline.example.payroll-verify.example/signin — it starts with "brightline.example", but reading right to left, the registered domain is **payroll-verify.example**. Brightline doesn't control it.

## Common link tricks

- **Subdomain disguise:** a trusted name placed on the left of an unrelated domain.
- **Lookalike domains:** small spelling changes, added words like "secure", "login", or "verify".
- **Hidden destinations:** link shorteners and buttons that hide the real address.
- **Sign-in pages:** a link that leads to a page asking for your password, especially when you weren't trying to sign in.

> The safest link is the one you don't need. If a message asks you to sign in or pay, go to the site yourself — by typing the address or using an app you already trust.

## Legitimate links are normal

Many real emails contain links. A newsletter linking to the organization's own site, or a document share that stays on your organization's file service, is routine. Inspecting links isn't about refusing to click anything; it's about confirming you'll end up where you expect.`,
    takeaways: [
      "Link text and link destination are independent.",
      "Find the registered domain by reading the hostname right to left.",
      "For sign-ins and payments, navigate to the site yourself.",
    ],
    sources: [SOURCES.ftcPhishing, SOURCES.cisaSow, SOURCES.nistCyber],
  },
  {
    id: "decisions-under-time-pressure",
    title: "Making Decisions Under Time Pressure",
    description: "Deadlines, threats and emergencies change how we think. Learn to recognize manufactured urgency — and genuine deadlines.",
    skillTags: ["urgency"],
    difficulty: "intermediate",
    estimatedMinutes: 7,
    diagram: "time-pressure",
    nextLessonId: "authority-and-trust",
    learningObjectives: [
      "Explain how urgency affects judgment",
      "Distinguish manufactured urgency from real deadlines",
      "Use a short pause as a deliberate security tool",
    ],
    content: `## Why urgency works

When we feel rushed, we rely more on quick impressions and less on careful checking. That's usually efficient — most daily decisions don't need deep analysis. Deceptive messages exploit this by attaching a cost to waiting: an account closure, a penalty, a missed prize, someone in danger.

Strong emotions, especially fear and worry for others, narrow attention further. In that state, the question in our heads shifts from "Is this real?" to "How do I fix this fast?"

## Manufactured vs. genuine urgency

Real organizations have real deadlines. Open enrollment closes. Bills are due. The difference is in how the deadline is framed:

- **Genuine deadlines** are usually announced in advance, through more than one channel, and often have a safe default ("If you do nothing, your current plan continues").
- **Manufactured urgency** is sudden, threatens escalating consequences, and is paired with a request that would be risky to rush: paying, signing in, sharing information, or keeping a secret.

Example: "Open enrollment closes Friday; no action needed if you're happy with your plan" versus "Confirm your banking details before payroll closes or your paycheck will be delayed." Both have deadlines. Only one makes waiting feel dangerous.

## The power of a pause

Very few legitimate requests are truly so urgent that you can't take two minutes to verify them. A short pause shifts you from fast to deliberate thinking. Some useful pause questions:

- What happens if I wait ten minutes?
- Who could I check this with right now?
- Is the urgency coming from the situation, or only from this message?

> HumanFirewall's simulator never uses a timer. Building judgment requires room to think — and real life almost always gives you that room, even when a message says otherwise.

## Family emergencies

Messages claiming a relative is stranded, arrested or hurt are especially powerful because they combine urgency with love. They often ask for secrecy ("Don't tell Mom"), which cuts you off from the quickest confirmation. Calling the person on a number you already have — or another family member — usually resolves it in minutes.`,
    takeaways: [
      "Urgency pushes us toward fast, less careful thinking.",
      "Real deadlines are pre-announced and often have a safe default; fake ones punish waiting.",
      "A deliberate pause is one of the most effective security behaviors.",
    ],
    sources: [SOURCES.ftcScams, SOURCES.ftcPhishing, SOURCES.nistPhishScale],
    researchTodos: [
      "Locate and verify peer-reviewed work on time pressure and phishing susceptibility before citing.",
    ],
  },
  {
    id: "authority-and-trust",
    title: "Understanding Authority and Trust",
    description: "Why requests from bosses, officials and institutions are hard to question — and how to question them politely.",
    skillTags: ["authority"],
    difficulty: "intermediate",
    estimatedMinutes: 7,
    nextLessonId: "protecting-sensitive-information",
    learningObjectives: [
      "Describe how authority influences compliance",
      "Recognize requests that bypass normal processes",
      "Practice verifying authority without being disrespectful",
    ],
    content: `## Authority is a shortcut

In most workplaces and communities, following reasonable requests from people in charge is the right thing to do. That habit is efficient and socially important. Deceptive messages borrow authority — a director, an IT department, a government office, a bank — because it makes questioning feel inappropriate.

## Warning signs: authority plus a bypass

Authority by itself isn't a red flag. The warning sign is authority used to skip normal steps:

- Asking you to use an unusual payment method (gift cards, wire transfers, cryptocurrency)
- Asking you to keep the request confidential, even from colleagues
- Saying they can't be reached by phone right now
- Asking you to break a policy "just this once"

Example: A message from the "Director" asking you to buy gift cards and send photos of the codes, while "stuck in meetings," combines all four. A real director asking you to review slides before a meeting — from their real address, with no pressure — combines none.

## Legitimate authority welcomes verification

Real leaders and institutions expect important requests to be checked. Many organizations make verification official policy, especially for payments. Banks and government agencies publicly state that they won't ask for passwords or codes.

> A legitimate request survives verification. A fake one depends on you not checking.

## How to verify politely

Questioning authority can feel uncomfortable. A few phrases that work:

- "Just confirming this is you — I got an unusual request by email."
- "Our process is to verify payment changes by phone, so I'm calling the number we have on file."
- "Happy to help — I'll check in with Finance first."

Most people appreciate the care. If someone becomes angry that you want to verify, that itself is useful information.`,
    takeaways: [
      "Authority is a normal social shortcut that scams exploit.",
      "The red flag is authority combined with bypassing normal process.",
      "Real authority expects and welcomes verification.",
    ],
    sources: [SOURCES.ftcGiftCards, SOURCES.ftcScams, SOURCES.cisaSow],
    researchTodos: [
      "Add a verified citation for research on authority and compliance (e.g., Cialdini's principles of influence) with a stable URL.",
    ],
  },
  {
    id: "protecting-sensitive-information",
    title: "Protecting Sensitive Information",
    description: "Passwords, codes, card numbers and identity details are keys. Learn which ones never belong in an email.",
    skillTags: ["sensitive-information"],
    difficulty: "beginner",
    estimatedMinutes: 6,
    nextLessonId: "independent-verification",
    learningObjectives: [
      "Identify the categories of information attackers want most",
      "Know which information organizations never request by email",
      "Recognize small requests that unlock large harm",
    ],
    content: `## Information as keys

Some information works like a key. With it, someone can sign in as you, spend your money, or open accounts in your name. The most valuable keys are:

- **Passwords and verification codes** (including one-time codes sent by text or an authenticator app)
- **Payment details:** card number, expiry date, security code, bank account and routing numbers
- **Identity details:** date of birth, government ID numbers, home address — especially in combination
- **PINs and security-question answers**

## Rules worth memorizing

- No legitimate organization needs your password by email, text or phone.
- Verification codes are for you to type into a site you opened yourself — never to read out or forward.
- Changes to where money goes (bank details, direct deposit) should always be confirmed through a known channel.

Example: A $1.99 "redelivery fee" seems harmless. But paying it on an unfamiliar site means typing your full card number, expiry date and security code — enough for much larger charges.

## Combinations matter

A single detail like your birthday might be public. But a date of birth plus your address plus a card PIN can let someone impersonate you. Be especially wary when a message asks for several identity details at once "to confirm your identity."

## When you've already shared something

Mistakes happen, and acting quickly reduces harm:

- **Password:** change it immediately, and anywhere else you reused it.
- **Card details:** call your bank using the number on your card.
- **At work:** tell IT right away. Fast reporting protects everyone, and good organizations don't punish honest reporting.

> In HumanFirewall, nothing you type ever leaves your browser, and the simulator never asks for real information. If any message — anywhere — asks for real credentials during "training," stop.`,
    takeaways: [
      "Passwords, codes, payment details and identity combinations are keys to your accounts.",
      "Legitimate organizations don't ask for passwords or codes by message.",
      "If you've shared something, act quickly and report it — that's the responsible move.",
    ],
    sources: [SOURCES.ftcPhishing, SOURCES.ftcScams, SOURCES.cisaSow],
  },
  {
    id: "independent-verification",
    title: "Independent Verification and Safe Decision-Making",
    description: "The single most reliable defense: confirm through a channel you already trust, not one the message gives you.",
    skillTags: ["independent-verification", "context-evaluation"],
    difficulty: "advanced",
    estimatedMinutes: 8,
    diagram: "verification-loop",
    nextLessonId: "signal-detection-theory",
    learningObjectives: [
      "Define independent verification",
      "Choose an appropriate trusted channel",
      "Decide when verification is worth the effort",
    ],
    content: `## Why verification beats detection

Spotting clues is useful, but sophisticated messages can have none: a real sender (from a compromised account), accurate context, and a polished tone. Independent verification works even then, because it doesn't depend on the message at all.

**Independent verification** means confirming a request through a channel that existed before the message arrived and that the message doesn't control.

## Good and bad channels

Good channels:

- A phone number saved in your contacts, printed on your card, or found in a signed contract
- Walking over to a colleague's desk
- Typing an organization's address yourself, or using an app you already installed
- Your organization's normal team chat

Bad channels:

- Replying to the message itself
- Calling a number listed in the message
- Clicking a link in the message to "verify"

Example: An email from your vendor asks you to update their bank details and includes a phone number "for questions." Calling that number reaches whoever sent the email. Calling the number in your signed contract reaches the real vendor.

## When is verification worth it?

Verification takes a little time, so use it where it matters most:

- Any request involving money, credentials, or sensitive data
- Unusual requests from familiar people
- Messages where you're genuinely unsure

> Choosing to verify isn't indecision. It's often the most skilled response available, and in HumanFirewall it's tracked as safe behavior separately from whether your final classification was right.

## Verification works both ways

Verification doesn't only catch scams — it confirms real messages, too. An unexpected document share from a colleague, a security alert, or an unusual request from your manager can all be confirmed in seconds. That means you can act on legitimate messages with confidence instead of ignoring them.`,
    takeaways: [
      "Verify through a channel that existed before the message and that the message doesn't control.",
      "Never verify using contact details supplied by the suspicious message.",
      "Verification confirms legitimate messages as well as catching fake ones.",
    ],
    sources: [SOURCES.ftcPhishing, SOURCES.ftcScams, SOURCES.cisaSow, SOURCES.nistPhishScale],
  },
  {
    id: "signal-detection-theory",
    title: "An Introduction to Signal Detection Theory",
    description: "The mathematics behind HumanFirewall's dashboard: why 'flag everything' isn't the same as getting better.",
    skillTags: ["context-evaluation"],
    difficulty: "advanced",
    estimatedMinutes: 10,
    diagram: "sdt",
    learningObjectives: [
      "Define hits, misses, false alarms and correct rejections",
      "Explain the difference between sensitivity (d′) and bias (c)",
      "Interpret your own dashboard metrics cautiously",
    ],
    content: `## Two kinds of messages, two kinds of answers

Every time you judge a message, there are four possible outcomes:

- **Hit:** the message was fraudulent and you flagged it.
- **Miss:** the message was fraudulent and you trusted it.
- **False alarm:** the message was legitimate and you flagged it.
- **Correct rejection:** the message was legitimate and you trusted it.

The **hit rate** is the proportion of fraudulent messages you flagged. The **false alarm rate** is the proportion of legitimate messages you flagged.

## Why accuracy alone can mislead

Imagine someone who flags every single message. Their hit rate is 100% — they catch every scam. But their false alarm rate is also 100%: they reject every real message. They haven't learned to tell the difference at all; they've just decided to say "suspicious" every time.

Signal Detection Theory (SDT), developed in psychophysics and widely used in psychology and medicine, separates these two things.

## The model

SDT imagines that each message produces some internal sense of "this seems fraudulent." Legitimate and fraudulent messages each produce a range of these impressions, often modeled as two overlapping bell curves. You set a threshold: above it, you flag the message.

- **Sensitivity (d′, "d-prime")** is how far apart the two curves are. Larger d′ means you can tell them apart better.
- **Criterion (c)** is where you place your threshold. A negative c means you lean toward flagging; a positive c means you lean toward trusting.

The formulas use Z, the inverse of the standard normal cumulative distribution:

> d′ = Z(hit rate) − Z(false alarm rate)
>
> c = −½ × [Z(hit rate) + Z(false alarm rate)]

Example: Hit rate 0.80 and false alarm rate 0.20 give Z(0.80) ≈ 0.84 and Z(0.20) ≈ −0.84, so d′ ≈ 1.68 and c = 0. Now suppose the same person becomes more suspicious: hit rate 0.93, false alarm rate 0.50. That gives d′ ≈ 1.48 and c ≈ −0.74. They catch more scams, but their ability to discriminate hasn't improved — they've mostly shifted their threshold.

## Handling perfect scores

If you flag 100% of scams, Z(1) is infinite. HumanFirewall uses the log-linear correction: add 0.5 to the hit and false-alarm counts and 1 to each category total before computing rates. This keeps estimates finite and is a standard, documented approach.

## Read your numbers cautiously

With only a handful of messages, these estimates are unstable — one decision can change them a lot. HumanFirewall waits until you've seen both legitimate and fraudulent messages before showing d′ and c, and labels small-sample estimates clearly. These are measures of performance on a training task, not assessments of you as a person.`,
    takeaways: [
      "Hit rate and false alarm rate must be considered together.",
      "d′ measures discrimination; c measures your tendency to flag or trust.",
      "Becoming more suspicious can raise hits without improving discrimination.",
    ],
    sources: [SOURCES.stanislaw1999, SOURCES.hautus1995, SOURCES.nistPhishScale],
    researchTodos: [
      "Add verified references for Green & Swets (1966) and Macmillan & Creelman (2005) with stable publisher URLs.",
    ],
  },
];

export function getLesson(id: string): AcademyLesson | undefined {
  return lessons.find((l) => l.id === id);
}
