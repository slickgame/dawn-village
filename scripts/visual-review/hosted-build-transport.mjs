import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const resultSeparator = '\nDAWN_HTTP_RESULT ';

// Use the workspace HTTPS client for the public build when Chromium cannot
// connect to the configured HTTPS proxy. Preserve the exact response bodies.
export async function serveHostedBuild(context, target) {
  const { origin } = new URL(target);
  const assets = new Map();
  await context.route(url => url.origin === origin, async route => {
    const request = route.request();
    if (request.method() !== 'GET') return route.continue();
    const url = request.url();
    if (!assets.has(url)) {
      assets.set(url, execute('curl', [
        '--silent', '--show-error', '--location', '--compressed', '--max-time', '20',
        '--write-out', resultSeparator + '%{http_code} %{content_type}', url
      ], { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 }).then(({ stdout }) => {
        const marker = stdout.lastIndexOf(resultSeparator);
        const [status, ...type] = stdout.subarray(marker + resultSeparator.length).toString().trim().split(' ');
        return { status: Number(status), contentType: type.join(' '), body: stdout.subarray(0, marker) };
      }));
    }
    try {
      await route.fulfill(await assets.get(url));
    } catch (error) {
      console.error('Could not load hosted asset', new URL(url).pathname, error.message);
      await route.abort().catch(() => {});
    }
  });
}
