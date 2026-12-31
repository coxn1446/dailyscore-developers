import React from 'react';
import { Link } from 'react-router-dom';
import DocsCode from '../components/Developers/DocsCode';

const HOST = 'https://thedailyscore.site';
const AUTHORIZE_URL = `${HOST}/oauth/authorize?response_type=code&client_id=CLIENT_ID&redirect_uri=REDIRECT_URI&scope=profile%3Aread%20scores%3Awrite&state=STATE&code_challenge=CHALLENGE&code_challenge_method=S256`;

const Section = ({ title, children }) => (
  <section className="space-y-space-sm">
    <h2 className="font-masthead text-headline-md text-primary text-balance">{title}</h2>
    {children}
  </section>
);

const buttonHtml = `<button type="button" class="daily-score-button">
  <img src="https://developers.thedailyscore.site/favicon-32x32.png" alt="" width="20" height="20" />
  Sign in with The Daily Score
</button>`;

const Developers = () => (
  <article className="mx-auto w-full max-w-5xl pb-space-xl">
    <h1 className="font-masthead text-headline-lg text-primary text-balance">For Developers</h1>
      <div className="mt-space-lg space-y-space-lg font-sans text-body-md text-primary">
        <Section title="Sign in with The Daily Score">
          <p className="max-w-measure">
            A game site can show Sign in with The Daily Score, read the reader’s handle, display
            name, and portrait, and post that game’s share text to The Daily Score. The reader can
            disconnect the game later in Settings.
          </p>
          <p className="max-w-measure">
            Create an app on this site to receive a <span className="font-mono text-caption">client_id</span> and a
            client secret. The secret is shown once. If you lose it, regenerate a new one.
            Until review, only the developer’s own Daily Score account can finish sign-in. Score
            posts stay blocked until the game is on The Daily Score.
          </p>
        </Section>

        <Section title="Create an app">
          <p className="max-w-measure">
            Sign in, open Apps, and create an app. Register each origin players use, such as{' '}
            <span className="font-mono text-caption">https://game.example</span>, and each redirect URI
            that must match exactly, such as <span className="font-mono text-caption">https://game.example/callback</span>.
            Copy the <span className="font-mono text-caption">client_id</span> and the client secret when it is shown.
          </p>
        </Section>

        <Section title="Client">
          <p className="max-w-measure">
            Keep the client secret on your game server. PKCE is still required.
            Keep tokens in memory or <span className="font-mono text-caption">sessionStorage</span>.
            Never put a token or the client secret on a URL.
          </p>
          <ul className="max-w-measure list-disc space-y-space-xs pl-space-lg">
            <li><span className="font-mono text-caption">client_id</span> is the id issued when the app is created</li>
            <li><span className="font-mono text-caption">client_secret</span> is shown once at create or regenerate</li>
            <li>Redirect URI must match a registered URI exactly</li>
            <li>Origin is the site where players open the game, such as <span className="font-mono text-caption">https://game.example</span></li>
            <li>Scopes: <span className="font-mono text-caption">profile:read scores:write</span></li>
            <li>PKCE method: S256</li>
          </ul>
        </Section>

        <Section title="Add the button">
          <p className="max-w-measure">
            After a round, show Sign in with The Daily Score. Copy HTML and CSS from the{' '}
            <Link to="/brand" className="underline decoration-primary underline-offset-2 hover:text-secondary hover:decoration-secondary">
              Brand kit
            </Link>
            , or start with this markup.
          </p>
          <DocsCode
            samples={{
              http: buttonHtml,
              javascript: `${buttonHtml}
<script>
  document.querySelector('.daily-score-button').addEventListener('click', () => {
    // Create PKCE values, then open the authorize URL.
  });
</script>`,
              curl: buttonHtml,
              python: buttonHtml,
              node: buttonHtml,
            }}
          />
        </Section>

        <Section title="Create a PKCE verifier and challenge">
          <p className="max-w-measure">
            Create a PKCE verifier and S256 challenge, plus a random <span className="font-mono text-caption">state</span> of
            8–256 characters. Store both.
          </p>
          <DocsCode
            samples={{
              http: `code_verifier = VERIFIER
code_challenge = BASE64URL(SHA256(VERIFIER))
code_challenge_method = S256
state = STATE`,
              javascript: `const randomUrl = (bytes) => {
  const buf = crypto.getRandomValues(new Uint8Array(bytes));
  let bin = '';
  buf.forEach((value) => { bin += String.fromCharCode(value); });
  return btoa(bin).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/g, '');
};

const s256 = async (verifier) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  let bin = '';
  new Uint8Array(digest).forEach((value) => { bin += String.fromCharCode(value); });
  return btoa(bin).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/g, '');
};

const verifier = randomUrl(48);
const state = randomUrl(16);
const challenge = await s256(verifier);
sessionStorage.setItem('ds-pkce', JSON.stringify({ verifier, state }));`,
              curl: `# Generate the verifier and S256 challenge in your app, then keep them for the token exchange.
# verifier, challenge, and state are URL-safe base64 strings.`,
              python: `import base64
import hashlib
import os
import secrets

def random_url(nbytes):
    return base64.urlsafe_b64encode(os.urandom(nbytes)).rstrip(b'=').decode()

verifier = random_url(48)
state = secrets.token_urlsafe(16)
challenge = base64.urlsafe_b64encode(
    hashlib.sha256(verifier.encode()).digest()
).rstrip(b'=').decode()`,
              node: `import crypto from 'node:crypto';

const randomUrl = (bytes) => crypto.randomBytes(bytes).toString('base64url');
const verifier = randomUrl(48);
const state = randomUrl(16);
const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');`,
            }}
          />
        </Section>

        <Section title="Open the authorize URL">
          <p className="max-w-measure">
            Send the reader to The Daily Score. <span className="font-mono text-caption">/oauth/authorize</span> stays
            in the browser, including when Play opened the game in an in-app browser. Do not rely on a
            Daily Score iOS app session.
          </p>
          <DocsCode
            samples={{
              http: `GET /oauth/authorize?response_type=code&client_id=CLIENT_ID&redirect_uri=REDIRECT_URI&scope=profile%3Aread%20scores%3Awrite&state=STATE&code_challenge=CHALLENGE&code_challenge_method=S256 HTTP/1.1
Host: thedailyscore.site`,
              javascript: `const url = new URL('${HOST}/oauth/authorize');
url.searchParams.set('response_type', 'code');
url.searchParams.set('client_id', 'CLIENT_ID');
url.searchParams.set('redirect_uri', 'REDIRECT_URI');
url.searchParams.set('scope', 'profile:read scores:write');
url.searchParams.set('state', state);
url.searchParams.set('code_challenge', challenge);
url.searchParams.set('code_challenge_method', 'S256');
location.assign(url.toString());`,
              curl: `curl -I '${AUTHORIZE_URL}'`,
              python: `from urllib.parse import urlencode

query = urlencode({
    'response_type': 'code',
    'client_id': 'CLIENT_ID',
    'redirect_uri': 'REDIRECT_URI',
    'scope': 'profile:read scores:write',
    'state': state,
    'code_challenge': challenge,
    'code_challenge_method': 'S256',
})
authorize_url = '${HOST}/oauth/authorize?' + query`,
              node: `const url = new URL('${HOST}/oauth/authorize');
url.searchParams.set('response_type', 'code');
url.searchParams.set('client_id', 'CLIENT_ID');
url.searchParams.set('redirect_uri', 'REDIRECT_URI');
url.searchParams.set('scope', 'profile:read scores:write');
url.searchParams.set('state', state);
url.searchParams.set('code_challenge', challenge);
url.searchParams.set('code_challenge_method', 'S256');`,
            }}
          />
        </Section>

        <Section title="Handle the redirect">
          <p className="max-w-measure">
            On redirect, require the matching <span className="font-mono text-caption">state</span>. Drop a mismatched
            state. On <span className="font-mono text-caption">error=access_denied</span>, stay signed out.
          </p>
          <DocsCode
            samples={{
              http: `GET /callback?code=CODE&state=STATE HTTP/1.1
Host: game.example

# Denied:
GET /callback?error=access_denied&state=STATE HTTP/1.1
Host: game.example`,
              javascript: `const params = new URLSearchParams(location.search);
const stored = JSON.parse(sessionStorage.getItem('ds-pkce') || 'null');
sessionStorage.removeItem('ds-pkce');
if (params.get('error') === 'access_denied') {
  // Stay signed out.
} else if (!stored || params.get('state') !== stored.state) {
  // Drop a mismatched state.
} else {
  const code = params.get('code');
  // Send code, verifier, and state to your game server.
}`,
              curl: `# The reader’s browser lands on your redirect URI:
# https://game.example/callback?code=CODE&state=STATE`,
              python: `from urllib.parse import parse_qs, urlparse

query = parse_qs(urlparse(callback_url).query)
if query.get('error', [None])[0] == 'access_denied':
    raise SystemExit('Sign-in was denied')
if query.get('state', [None])[0] != stored_state:
    raise SystemExit('State mismatch')
code = query.get('code', [None])[0]`,
              node: `const url = new URL(callbackUrl);
if (url.searchParams.get('error') === 'access_denied') {
  throw new Error('Sign-in was denied');
}
if (url.searchParams.get('state') !== storedState) {
  throw new Error('State mismatch');
}
const code = url.searchParams.get('code');`,
            }}
          />
        </Section>

        <Section title="Exchange the code">
          <p className="max-w-measure">
            <span className="font-mono text-caption">POST /api/oauth/token</span> as{' '}
            <span className="font-mono text-caption">application/x-www-form-urlencoded</span> with{' '}
            <span className="font-mono text-caption">grant_type=authorization_code</span>,{' '}
            <span className="font-mono text-caption">code</span>, <span className="font-mono text-caption">redirect_uri</span>,{' '}
            <span className="font-mono text-caption">client_id</span>, <span className="font-mono text-caption">client_secret</span>, and{' '}
            <span className="font-mono text-caption">code_verifier</span>. Keep{' '}
            <span className="font-mono text-caption">access_token</span> and <span className="font-mono text-caption">refresh_token</span> in
            memory or sessionStorage. Do this on your game server.
          </p>
          <DocsCode
            samples={{
              http: `POST /api/oauth/token HTTP/1.1
Host: thedailyscore.site
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code=CODE&redirect_uri=REDIRECT_URI&client_id=CLIENT_ID&client_secret=CLIENT_SECRET&code_verifier=VERIFIER`,
              javascript: `await fetch('/api/daily-score/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ code, state }),
});
// Your server exchanges the code. Do not send client_secret from the browser.`,
              curl: `curl -X POST '${HOST}/api/oauth/token' \\
  -H 'Content-Type: application/x-www-form-urlencoded' \\
  --data-urlencode 'grant_type=authorization_code' \\
  --data-urlencode 'code=CODE' \\
  --data-urlencode 'redirect_uri=REDIRECT_URI' \\
  --data-urlencode 'client_id=CLIENT_ID' \\
  --data-urlencode 'client_secret=CLIENT_SECRET' \\
  --data-urlencode 'code_verifier=VERIFIER'`,
              python: `import requests

response = requests.post(
    '${HOST}/api/oauth/token',
    data={
        'grant_type': 'authorization_code',
        'code': code,
        'redirect_uri': 'REDIRECT_URI',
        'client_id': 'CLIENT_ID',
        'client_secret': 'CLIENT_SECRET',
        'code_verifier': verifier,
    },
)
tokens = response.json()`,
              node: `const body = new URLSearchParams({
  grant_type: 'authorization_code',
  code,
  redirect_uri: 'REDIRECT_URI',
  client_id: 'CLIENT_ID',
  client_secret: 'CLIENT_SECRET',
  code_verifier: verifier,
});
const response = await fetch('${HOST}/api/oauth/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body,
});
const tokens = await response.json();`,
            }}
          />
        </Section>

        <Section title="Read the profile">
          <p className="max-w-measure">
            <span className="font-mono text-caption">GET /api/oauth/profile</span> with{' '}
            <span className="font-mono text-caption">Authorization: Bearer &lt;access_token&gt;</span> returns{' '}
            <span className="font-mono text-caption">{'{ handle, display_name, portrait_url }'}</span>.
          </p>
          <DocsCode
            samples={{
              http: `GET /api/oauth/profile HTTP/1.1
Host: thedailyscore.site
Authorization: Bearer ACCESS_TOKEN`,
              javascript: `const response = await fetch('/api/daily-score/profile');
const profile = await response.json();
// { handle, display_name, portrait_url }`,
              curl: `curl '${HOST}/api/oauth/profile' \\
  -H 'Authorization: Bearer ACCESS_TOKEN'`,
              python: `import requests

response = requests.get(
    '${HOST}/api/oauth/profile',
    headers={'Authorization': 'Bearer ACCESS_TOKEN'},
)
profile = response.json()`,
              node: `const response = await fetch('${HOST}/api/oauth/profile', {
  headers: { Authorization: 'Bearer ACCESS_TOKEN' },
});
const profile = await response.json();`,
            }}
          />
        </Section>

        <Section title="Post a score">
          <p className="max-w-measure">
            Show Post to The Daily Score. Send <span className="font-mono text-caption">{'{ "paste": "<exact Share results text>" }'}</span> to{' '}
            <span className="font-mono text-caption">POST /api/oauth/scores</span>. Send the English share.
            Success: show filed. <span className="font-mono text-caption">409</span>: already filed.{' '}
            <span className="font-mono text-caption">401</span>: connect again.{' '}
            <span className="font-mono text-caption">400</span>: paste rejected.
          </p>
          <DocsCode
            samples={{
              http: `POST /api/oauth/scores HTTP/1.1
Host: thedailyscore.site
Authorization: Bearer ACCESS_TOKEN
Content-Type: application/json
Origin: https://game.example

{ "paste": "<exact Share results text>" }`,
              javascript: `await fetch('/api/daily-score/scores', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ paste }),
});`,
              curl: `curl -X POST '${HOST}/api/oauth/scores' \\
  -H 'Authorization: Bearer ACCESS_TOKEN' \\
  -H 'Content-Type: application/json' \\
  -H 'Origin: https://game.example' \\
  -d '{"paste":"<exact Share results text>"}'`,
              python: `import requests

response = requests.post(
    '${HOST}/api/oauth/scores',
    headers={
        'Authorization': 'Bearer ACCESS_TOKEN',
        'Origin': 'https://game.example',
    },
    json={'paste': paste},
)`,
              node: `const response = await fetch('${HOST}/api/oauth/scores', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer ACCESS_TOKEN',
    'Content-Type': 'application/json',
    Origin: 'https://game.example',
  },
  body: JSON.stringify({ paste }),
});`,
            }}
          />
        </Section>

        <Section title="Refresh the token">
          <p className="max-w-measure">
            Refresh with <span className="font-mono text-caption">grant_type=refresh_token</span>,{' '}
            <span className="font-mono text-caption">refresh_token</span>, <span className="font-mono text-caption">client_id</span>, and{' '}
            <span className="font-mono text-caption">client_secret</span> before
            the access token expires. A reused refresh token revokes the grant.
          </p>
          <DocsCode
            samples={{
              http: `POST /api/oauth/token HTTP/1.1
Host: thedailyscore.site
Content-Type: application/x-www-form-urlencoded

grant_type=refresh_token&refresh_token=REFRESH_TOKEN&client_id=CLIENT_ID&client_secret=CLIENT_SECRET`,
              javascript: `await fetch('/api/daily-score/refresh', { method: 'POST' });
// Your server refreshes the token. Do not send client_secret from the browser.`,
              curl: `curl -X POST '${HOST}/api/oauth/token' \\
  -H 'Content-Type: application/x-www-form-urlencoded' \\
  --data-urlencode 'grant_type=refresh_token' \\
  --data-urlencode 'refresh_token=REFRESH_TOKEN' \\
  --data-urlencode 'client_id=CLIENT_ID' \\
  --data-urlencode 'client_secret=CLIENT_SECRET'`,
              python: `import requests

response = requests.post(
    '${HOST}/api/oauth/token',
    data={
        'grant_type': 'refresh_token',
        'refresh_token': refresh_token,
        'client_id': 'CLIENT_ID',
        'client_secret': 'CLIENT_SECRET',
    },
)
tokens = response.json()`,
              node: `const body = new URLSearchParams({
  grant_type: 'refresh_token',
  refresh_token: refreshToken,
  client_id: 'CLIENT_ID',
  client_secret: 'CLIENT_SECRET',
});
const response = await fetch('${HOST}/api/oauth/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body,
});
const tokens = await response.json();`,
            }}
          />
        </Section>

        <Section title="Disconnect">
          <p className="max-w-measure">
            Disconnect on the game: <span className="font-mono text-caption">POST /api/oauth/revoke</span> with{' '}
            <span className="font-mono text-caption">token</span>, <span className="font-mono text-caption">client_id</span>, and{' '}
            <span className="font-mono text-caption">client_secret</span>, then drop local tokens.
            Daily Score Settings Disconnect also kills the token; the game discovers that on the next 401.
          </p>
          <DocsCode
            samples={{
              http: `POST /api/oauth/revoke HTTP/1.1
Host: thedailyscore.site
Content-Type: application/x-www-form-urlencoded

token=ACCESS_TOKEN&client_id=CLIENT_ID&client_secret=CLIENT_SECRET`,
              javascript: `await fetch('/api/daily-score/revoke', { method: 'POST' });
// Your server revokes the token, then drop the local session.`,
              curl: `curl -X POST '${HOST}/api/oauth/revoke' \\
  -H 'Content-Type: application/x-www-form-urlencoded' \\
  --data-urlencode 'token=ACCESS_TOKEN' \\
  --data-urlencode 'client_id=CLIENT_ID' \\
  --data-urlencode 'client_secret=CLIENT_SECRET'`,
              python: `import requests

requests.post(
    '${HOST}/api/oauth/revoke',
    data={
        'token': access_token,
        'client_id': 'CLIENT_ID',
        'client_secret': 'CLIENT_SECRET',
    },
)`,
              node: `const body = new URLSearchParams({
  token: accessToken,
  client_id: 'CLIENT_ID',
  client_secret: 'CLIENT_SECRET',
});
await fetch('${HOST}/api/oauth/revoke', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body,
});`,
            }}
          />
        </Section>

        <Section title="If the game is not ready">
          <p className="max-w-measure">
            Authorize with an unknown <span className="font-mono text-caption">client_id</span> stays on The Daily Score
            and shows “This game is not set up with The Daily Score.” A pending app stays on The Daily Score
            for every reader except the developer and shows “This game is still in review.” A redirect URI
            that is not registered stays on The Daily Score and shows “Redirect URI is not allowed.” Token
            exchange with an unknown client returns <span className="font-mono text-caption">invalid_client</span>.
          </p>
        </Section>
      </div>
  </article>
);

export default Developers;
