# Design rules

How to design a site or system with this pack so that it is clear, original and easy to use.

**[check]** = `poet-check` tests this for you. **[style]** = tested when you add `--style`. The rest needs a person to look.

## 1. Before drawing

- Write down who uses it, the one main thing each person comes to do, and what they use it on (phone, slow data, shared computer).
- Use the client's real colours. Read them from their logo or website, never guess. Say so if you could not confirm them.
- Ask before using another organisation's logo. Until they agree, set its name as plain text.
- List every screen the scope asks for. Keep a table of what is drawn and what is not.

## 2. Make it look designed, not generated

- Start from the content of this project. If the page would still make sense with another client's name on it, it is a template.
- No gradients behind content. **[style]**
- No emoji. Use the pack's icons. **[style]**
- No em dashes in the interface. Use a full stop or a comma. **[style]**
- No small all-capitals labels above headings. Use sentence case everywhere. **[style]**
- No decorative patterns, blobs or stock illustrations. Do not use cultural patterns as decoration.
- Do not put everything in a rounded card with a shadow. A thin line and good spacing usually separate things better.
- Do not turn every status into a coloured pill. Plain words in a fixed place are easier to scan.
- No slogans. A heading says what the page is or what needs attention: "47 approved loans have not been paid", not "Insights at a glance".

Some blocks in the pack (`Hero`, `SiteSection`, `StatCard`, `Eyebrow`) can use gradients or capitals. Choose the plain variant unless the client's brand calls for the other.

## 3. Colour

- One main colour for actions: buttons, links, selected items. Set it as `primary`.
- One accent with one job, such as marking the current page and step. Do not spread it around.
- Keep the error red apart from a red brand colour. Use a darker red for errors and always add words, such as "2 days late".
- Never use colour alone to say something. Add a word or an icon.
- Text contrast is at least 4.5:1, or 3:1 for large text. **[check]**
- In charts, use shades of one colour for stages of the same thing. Save the strong colour for the gap people must act on.
- If the brand colours change, search for every old colour value. Look for ones hidden in charts, diagrams and written descriptions.

## 4. Type and layout

- One typeface, chosen for reading. Body text is 16px or 17px. Nothing is smaller than 12px. **[check]**
- One `h1` on each page, saying what the page is for. **[check]**
- Lines of text are at most about 65 characters long.
- Use numerals of equal width in tables and amounts (`font-variant-numeric: tabular-nums`).
- Nothing scrolls sideways at 390px or 1440px. Wide tables scroll inside their own box. **[check]**
- Design the phone screen on purpose. Do not just let the desktop page stack.

## 5. Words

- Write for someone reading in a second language: short sentences, everyday words.
- Buttons say what happens: "Send my request", not "Submit".
- An error says what went wrong and what to do next.
- Show the reason, not a score. "5 of 6 rules met" can be checked. "87% match" cannot.
- Dates and amounts are complete: "Thu 18 March", "MWK 3,500,000".
- Have a fluent speaker check every translation. Mark it as a draft until then.
- Messages by SMS or email carry the same name as the site, so people do not take them for a scam. Keep an SMS under 160 characters.

## 6. Screens and states

- Draw the empty, loading, error, offline and finished states, not only the full one.
- Show progress as dated steps, with the current step marked and who must act next.
- Keep typed answers when the connection drops or the page is closed.
- Before anything is sent, show exactly what will be shared and with whom. Offer a real way to say no.
- Separate steps that sound alike. Approved is not paid.
- Sample people, amounts and organisations are invented, and the page says they are samples.

## 7. Everyone can use it

- Every button, link and field has a name for screen readers. A placeholder is not a label. **[check]**
- Every image has alt text, or `alt=""` if it is decoration. **[check]**
- Touch targets are at least 24px, and 44px for the main controls. **[check]**
- The page has a title and a language. **[check]**
- Everything works with the keyboard, and the focus outline is visible.
- Animation stops for people who ask for reduced motion.

## 8. Privacy and security people can see

- Ask for long passwords (10 or more characters, mixed case and numbers) and limit code attempts.
- Mask ID and account numbers for anyone who does not need the full number.
- State the file types and size limit next to every upload.
- Sign people out after a quiet period, and tell them.
- Keep a record of views, changes and exports. Leave names out of exported totals, and hide very small counts.
- Let people get a copy of their data, withdraw permission and ask for deletion.

These are only the visible part. The server must enforce every one of them.

## 9. Before you hand it over

1. Run the checks and fix every error. Read the warnings and decide on each one.

   ```bash
   npx poet-check http://localhost:5173 --routes /,/about --flow check.flow.json --style --shots shots
   ```

2. Click through the main task from start to end, and the ways it can go wrong. Put the main path in the flow file.
3. Look at every screenshot yourself, desktop and phone. The tool cannot see bad spacing, odd line breaks or a confusing order.
4. Check a surprising result on the page before you believe it or dismiss it.
5. Search the text for old names, old colours and claims that are no longer true.
6. Say plainly what is not finished or not checked.

## What poet-check looks at

It opens each page in Chrome or Edge at 1440px and 390px. It needs Node 22 or newer.

| Rule | Level |
|---|---|
| Script errors, images that did not load, a flow step that failed | error |
| Sideways scrolling | error |
| Text contrast | error |
| Missing title, language, viewport tag, `h1`, alt text or control name | error |
| Touch targets under 24px that crowd another target | error |
| Touch targets under 44px tall, text under 12px, fonts that did not load, more than one `h1` | warning |
| Gradients, emoji, em dashes, all-capitals text (`--style`) | warning |
| What search engines need (`--seo`), listed in [SEO-RULES.md](SEO-RULES.md) | both |

It exits with 1 when there are errors, so it can stop a build. It skips text over a picture or a gradient and text on
disabled controls: check those by eye. It does not test menus, dialogs or tabs that are closed when the page loads,
keyboard use or reading order. Passing is not proof that a page is accessible.

A flow file is a list of steps: `goto` an address, `fill` a field (found by its label) `with` a value, `click` a button
or link by its text, and `see` text that must be on the page. It runs at both sizes, so look for text that phones show too.

```json
[
  { "goto": "/login" },
  { "fill": "Email", "with": "a@example.com" },
  { "click": "Sign in" },
  { "see": "Good morning" }
]
```

Use test accounts only in flow files. Never save a real password in one.
