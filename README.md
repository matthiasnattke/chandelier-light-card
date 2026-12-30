<p align="center">
  <img src="https://raw.githubusercontent.com/matthiasnattke/chandelier-light-card/main/images/icon.png" alt="" width="96" height="96">
</p>

# Chandelier Light Card

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=chandelier-light-card&category=plugin"><img src="https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white" alt="Home Assistant Marketplace"></a>
  <a href="https://github.com/matthiasnattke/chandelier-light-card/releases/latest"><img src="https://img.shields.io/github/v/release/matthiasnattke/chandelier-light-card?style=for-the-badge&label=Release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/matthiasnattke/chandelier-light-card?style=for-the-badge" alt="License"></a>
  <a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

A **chandelier for your dashboard**: every bulb glows in its real colour and brightness, and you can tap a single bulb to control it on its own.

![Preview](images/preview.png)

- **Notices the wall switch:** bulbs without power are shown as *off at the wall switch*. A light group on its own often keeps saying *on*.
- **Every bulb by itself:** tap one, and the sliders and the button belong to that bulb. A tap on the middle brings back the whole lamp.
- **Honest numbers:** brightness and colour temperature are taken from the bulbs that are really lit.
- **Finds the bulbs by itself** in Hue rooms and light groups of Home Assistant, or takes your own list in your order.
- **Without the picture** it is a compact light tile with the same wall switch detection.
- Texts in **all languages of Home Assistant**, following the user's language.

## Installation

### 1. Home Assistant Marketplace (recommended)

1. Click the button below, or open **Settings > Marketplace** and search for **Chandelier Light Card**.
2. Click **Download** and confirm.
3. Reload the browser (in the app: pull down to refresh).
4. Edit a dashboard → **Add card** → search for **Chandelier Light Card**. It starts with an example config.

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=chandelier-light-card&category=plugin"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open your Home Assistant instance and open this repository in the Marketplace."></a>

> [!TIP]
> Updates then appear under **Settings > Updates**, next to the Home Assistant updates.

If the search does not find the card yet, add it once as a custom repository: ⋮ → *Custom repositories* → `https://github.com/matthiasnattke/chandelier-light-card`, type *Dashboard*.

### 2. Manual installation

1. Download [`chandelier-light-card.js`](https://github.com/matthiasnattke/chandelier-light-card/raw/main/chandelier-light-card.js) and, for languages other than English and German, [`chandelier-light-card-lang.js`](https://github.com/matthiasnattke/chandelier-light-card/raw/main/chandelier-light-card-lang.js).
2. Copy both to the same folder, `<config>/www/`. Only the first one is added as a resource.
3. **Settings > Dashboards** → ⋮ → **Resources** → add `/local/chandelier-light-card.js` as *JavaScript module*.
4. Reload the browser.

## Options

All options can be set in the **visual editor**. From Home Assistant 2026.6 on, the card is also **suggested** when you add a card *by entity* and pick a light group with at least three bulbs.

| Option | Description |
|---|---|
| `entity` | Light or light group (required) |
| `bulbs` | List of bulbs in the order around the lamp, starting at the top, clockwise. Without it, the members of the group are used |
| `name` | Name shown on the card |
| `picture` | `false` hides the picture |
| `temp` | `false` hides the slider for the colour temperature |

```yaml
type: custom:chandelier-light-card
entity: light.living_room
```

> [!NOTE]
> A bulb counts as switched off at the wall when Home Assistant reports it as *unavailable*. Depending on the system this takes from a few seconds up to some minutes.

## Deutsch

Ein Leuchter mit mehreren Lampen als Bild: Jede Lampe leuchtet in ihrer echten Farbe und lässt sich antippen und einzeln steuern. Sind Lampen am Wandschalter stromlos, sagt die Karte das auch. Einrichten lässt sich alles im grafischen Editor, die Texte folgen der Sprache des Benutzers.

## Accessibility and languages

- Everything that can be tapped also works with the keyboard (Tab, Enter, Space) and shows a visible focus.
- Drawings and fields have names for screen readers.
- Animations stop when the system asks for reduced motion.
- Text contrast is checked in the light and dark default theme (WCAG AA).
- Every bulb in the picture can be reached with the keyboard and says its name and state.
- Texts are available in all 65 languages and variants Home Assistant offers. English and German are maintained by the author; the others were translated by an AI (Claude) and still need a native speaker's eye. **Something sounds odd? [Improving a translation](TRANSLATING.md) takes two minutes and no programming.**

![The card in Polish, Japanese, Hebrew and Greek](images/languages.png)

## ☕ Support this project

I build these cards in my free time. If one of them makes your dashboard nicer, you are welcome to buy me a coffee – completely voluntary, and thank you!

<a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>

## License

MIT – see [LICENSE](LICENSE).
