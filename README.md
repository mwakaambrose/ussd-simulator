# USSD Simulator

A web-based USSD testing tool that renders a modern feature phone (KaiOS / Nokia 225 style) and drives a real GSM-style USSD session (`CON` / `END`) against any external callback API — or a built-in mock gateway with no backend required.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS**. The USSD protocol engine is kept separate from the React UI.

![USSD Simulator — phone UI and request logs](./docs/screenshot.png)

## Quick start

**Requirements:** Node.js 18+ and npm (or yarn).

```bash
# Clone the repo, then:
cd ussd-simulator
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm start
```

Runs the optimized app (default port 3000).

### Other scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Create production build |
| `npm start` | Serve production build |
| `npm run lint` | Run ESLint |

## First session (mock mode)

The app starts in **Mock mode** by default:

1. On the phone, type a USSD code (e.g. `*165#`) using the keypad or keyboard.
2. Press the **green call key** (or `Enter`).
3. Walk the menu with number keys; press green again to send each reply.

Try `*165# → 2 → 3` for a long statement that exercises scrolling (`↑` / `↓`).

## Using a real API

1. Click the **gear icon** (top right) to open settings.
2. Turn **Mock gateway mode** off.
3. Set your **API endpoint URL**, method (GET/POST), body format, headers, timeout, and field mapping.
4. Dial your service code on the phone.

Live requests are **forwarded server-side** through `/api/ussd-proxy`. Your callback API does **not** need CORS headers or origin allowlists — the simulator's server calls the URL directly.

Each request sends the four canonical USSD fields (renamable via field mapping):

```json
{
  "sessionId": "USSD_...",
  "phoneNumber": "256700000000",
  "serviceCode": "*165#",
  "text": "1*2"
}
```

Your endpoint replies with plain text:

```
CON Welcome to My Service
1. Balance
2. Savings
```

- `CON` — keep session open, wait for next input  
- `END` — terminate session  

### Callback URL reachability

| Simulator host | Callback URL | Works? |
|----------------|--------------|--------|
| `localhost` | `http://myapp.test/...` (Valet/Herd) | Yes — same machine |
| Deployed (Vercel, etc.) | `https://api.example.com/...` | Yes — public URL |
| Deployed | Private `.test` / LAN-only host | No — must be reachable from the server |

## UI overview

| Area | Purpose |
|------|---------|
| **Phone** | Dial, navigate menus, see USSD screens |
| **Logs** (toggle in header) | Request/response traffic, expandable payloads, detailed errors |
| **Timeline** | Step-by-step view of the active session |
| **Sessions** | History, replay, JSON export |
| **Settings** (gear) | Endpoint, headers, field mapping, mock controls |

Settings, logs, and session history **persist in the browser** (localStorage) across page refreshes.

### Keyboard shortcuts

`0–9` · `*` · `#` · `Enter` = send · `Backspace` = clear · `Esc` = end session · `↑` `↓` = scroll screen

## Project structure

```
lib/ussd/              Pure USSD engine (no React)
  types.ts               Config, session, and log types
  engine.ts              Session lifecycle, gateway step, server proxy transport
  mockGateway.ts         Built-in menu tree for mock mode
  errors.ts              Detailed log errors + generic phone messages
  mapping.ts             Provider field renaming

lib/storage/           Browser persistence (localStorage)

app/api/ussd-proxy/    Server-side proxy for live API calls (no CORS needed)

hooks/
  useUssd.ts             Session state machine
  usePersistedUi.ts      Theme and panel preferences

components/
  phone/                 Phone shell, KaiOS-style screen, keypad
  panels/                Config, logs, timeline, sessions
  DevPanel.tsx           Tabbed developer panel
  SettingsDrawer.tsx     Configuration drawer
```

To change demo flows, edit `lib/ussd/mockGateway.ts`.

## Features

- KaiOS-style color phone UI with clickable keypad
- Real USSD session model: session ID, phone number, accumulating `text`, screen history
- Server-side proxy for external APIs — no backend CORS configuration required
- Session timeout with on-screen countdown
- Detailed error logs; generic operator-style errors on the phone screen
- Request/response logs, session timeline, replay, and JSON export
- Dark / light mode
- Persistent settings and logs across refresh

## License

Private — see repository owner for terms.
