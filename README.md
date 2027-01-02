# CHHUTTA

A small puzzle game about giving change. Digital payments are down, and a neighbourhood grocery shop runs on cash alone. Give exact change, look ahead at the queue, and do not spend the coin you will need for Grandma.

**Play:** https://rahulgxc-bot.github.io/chhutta/

- **First Shift:** seven customers, one trap, one rewind.
- **Daily:** a new puzzle of 20 customers at midnight, India time.
- **Endless:** keep the shop open as long as you can.

One HTML file. No downloads, no accounts, no tracking. All drawings are SVG and CSS, and all sounds are made in the browser with the Web Audio API.

The idea and direction were developed with Claude. ChatGPT wrote the code, art and sound.

Copyright 2026 Draft & Data Studio. All rights reserved.

## Tests

```
node --test tests/logic.test.cjs
```

Eight checks of the puzzle rules: change always adds up, First Shift can be finished, and 120 days of daily puzzles each have a perfect plan. They also run on GitHub for every push and pull request.
