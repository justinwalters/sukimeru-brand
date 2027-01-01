# Sukimeru brand guide

**Version 1.1.0 · Product name and full visual identity approved on 3 December 2026 · White and Concrete approved on 31 December 2026**

**From a shrug to a decision.**

Private advice for hard decisions.

Sukimeru helps the person who has to make a decision hear from people who see different parts of it. Ask them separately, read the reasons behind their answers, and give those reasons the weight they deserve. The owner makes the call.

The approval covers the product name and the full speech-bubble and check identity. Public rollout, domain selection, account changes and product claims require their own authorization and evidence.

## The name

Write **Sukimeru** as one word with an initial capital S. Say it in four beats, *su · ki · me · ru*. Sukimeru is a coined name. It recalls *kata o sukumeru* (肩をすくめる), to shrug one's shoulders, and joins *su* to *kimeru* (決める), to decide. **Suki** stays visible in the middle of that idea. The shrug is the moment someone admits “I’m unsure.” The product gives them a way to ask a better question. **スキメル** is a proposed Japanese rendering. [Cambridge on “shrug”](https://dictionary.cambridge.org/ja/dictionary/english-japanese/shrug) · [Cambridge on 決める](https://dictionary.cambridge.org/us/dictionary/japanese-english/%E6%B1%BA%E3%82%81%E3%82%8B)

DecisionInvitation is the historical product name. At the first encounter for existing users during an authorized transition, say **“DecisionInvitation is now Sukimeru.”**

## What makes it useful

| Product idea | What the owner or adviser experiences |
| --- | --- |
| Ask separately | Invite the people who know the issue and the people who will live with the outcome. Ask each for a perspective in their own words. |
| Read the reasoning | Keep differing answers, conditions and dissent visible. A reason may change the decision even when its option is less popular. |
| Show the weight of advice | Where supported, show how many advisers replied, the headcount by option and how owner-assigned weights affect support among the replies. |
| Keep the decision with the owner | Advice helps the owner see the tradeoffs. The owner makes the call. |

Use everyday words like “answer,” “reason” and “what would change your mind?” Give advisers permission to qualify their answer, disagree or say what information they need.

## Official artwork

The symbol is a navy speech bubble with a check cut through its upper-right edge. The bubble stands for the advice people offer. The open check leads to a Vermilion point where the owner makes the call. The small speech tail and the point sit at opposite ends of the same diagonal. On the standalone mark, the check is transparent and takes the color of the background.

In the wordmark, **Suki** uses IBM Plex Sans Regular and **meru** uses Light. The orange endpoint matches the diameter of the lowercase **i** dot in the horizontal logo. The production artwork uses outlined lettering. Use the supplied artwork wherever the wordmark appears.

| Placement | Use |
| --- | --- |
| Light website header, email or presentation | [Primary horizontal SVG](../production/logo/lockup-primary.svg) or [transparent PNG](../production/logo/lockup-primary.png) |
| Dark background | [Reverse horizontal SVG](../production/logo/lockup-reverse.svg) or [transparent PNG](../production/logo/lockup-reverse.png) |
| One-color printing | [Ink horizontal SVG](../production/logo/lockup-ink.svg) or [white horizontal SVG](../production/logo/lockup-white.svg) |
| Name without symbol | [Primary wordmark SVG](../production/logo/wordmark-primary.svg) with reverse, ink and white variants in the [logo folder](../production/logo/) |
| Symbol alone | [Full color](../production/logo/symbol.svg), [reverse](../production/logo/symbol-reverse.svg) or [single ink](../production/logo/symbol-ink.svg) |
| App icon | [Opaque square 1024 px PNG](../production/icons/app-icon-1024.png) or [editable SVG](../production/icons/app-icon.svg). Let the platform apply its corner mask. |
| Favicon and touch icons | [16 px favicon master](../production/icons/favicon-16.svg) and [PNG exports](../production/icons/) at 16, 32, 64, 180, 192 and 512 px. The 16 px master has a wider check and larger point. |
| Visual reference | [Icon proof](../production/proofs/Sukimeru-icon-proof.png), [identity and family comparison](../production/proofs/Sukimeru-identity.png) and [one-page PDF](../production/proofs/Sukimeru-identity.pdf) |

Keep clear space around the horizontal logo equal to the height of its lowercase **u**. Display the full-color horizontal logo at least **120 px wide** so its points stay at least two pixels across. Choose the dedicated icon for small, square slots. Keep logo geometry, proportions and point placement intact. Choose a quiet, solid background so the transparent check stays legible.

## Color and accessibility

| Color | Value | Role |
| --- | --- | --- |
| Ink Navy | `#042747` | Primary mark and foreground on White and Concrete |
| White | `#FFFFFF` | Main light background: pages, fields, the app icon |
| Concrete | `#E1E5E7` | Second surface: bands, boxes and areas beside White |
| Vermilion | `#D54B1E` | The check endpoint and lowercase **i** dot |

White comes first and Concrete second. Cream, beige and warm gray surfaces are retired. Ink Navy has a contrast of 15.15:1 on White and 11.95:1 on Concrete. Concrete beside White is a faint edge, so give form fields and controls a visible outline.

Use [JSON tokens](../assets/tokens/sukimeru.json) or [CSS tokens](../assets/tokens/sukimeru.css) for implementation. Keep Vermilion reserved for the two identity points. Use readable text labels for meaning, states and chart series, with contrast checked on the actual surface. Preserve visible keyboard focus and check reflow at narrow widths. Give the logo or standalone linked icon the accessible name **Sukimeru**. When the same link already contains a visible “Sukimeru” label, make its graphic decorative to avoid announcing the name twice. Use selectable text for labels, explanations and results.

## Family relationship

Ink Navy, White, Concrete and Vermilion connect Sukimeru to the aSUKIra family. Sukimeru has its own geometric silhouette and carries its own signature on product headers, app icons and invitations. Use the family comparison in brand presentations. [aSUKIra parent brand master](https://github.com/justinwalters/asukira-brand/blob/3c2829f058448fc8151c474864415254c0ed8134/production/logo-package-v1/01-master/asukira-mark-master-full-color.svg) · [taSukigap identity decision](https://github.com/justinwalters/tasuki-gap/blob/b2411f0eebbb11a06f8fc5f036f05c954073c3bb/brand-assets/docs/decisions/0003-rename-tasukigap-three-candle-mark.md) · [taSukigap typography](https://github.com/justinwalters/tasuki-gap/blob/b2411f0eebbb11a06f8fc5f036f05c954073c3bb/brand-assets/docs/typography.md)

## Copy to start from

**Homepage headline**

Whose advice could change your mind?

**Supporting copy**

Ask people who know the issue and people who will live with the outcome. See where their answers differ, read why, and decide how much each perspective matters.

**Guest invitation**

“Jordan would value your advice on the June launch. You know the handover schedule. What would make June workable?” Follow with **Give your advice** and a verified explanation of who can see the reply and the guest’s name.

**Results**

“2 of 2 advisers replied. The headcount is tied. With the weights you assigned, June has 75% support.” Show headcount beside weighted support among replies received and keep the reasons visible, especially dissent.

**Optional AI**

“If cost were equal, would you still hesitate?” Label simulated advisers as AI and keep their suggestions distinguishable from human responses. Describe availability and scope from verified implementation evidence.

Use the [channel guidance](channel-guidance.md) for applications and claim review. See [asset rights and attribution](../ASSET-LICENSE.md) for distribution guidance.
