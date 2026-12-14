import * as fs from 'fs';
import * as path from 'path';
import { GalyleoServers, resolveServers, IServerSettings } from '../servers';

const HUB = 'https://hub.example.org';
const SERVICE = `${HUB}/services/galyleo`;
const PAGES_STUDIO = 'https://engagelively.github.io/galyleo-dashboard/';

function settings(overrides: Partial<IServerSettings> = {}): IServerSettings {
  return {
    manualPublishServer: '',
    tableServers: [],
    defaultStudioURL: PAGES_STUDIO,
    ...overrides
  };
}

/** A promise with its resolve function, to control when fetchEnv answers. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(r => {
    resolve = r;
  });
  return { promise, resolve };
}

describe('the tableServers setting', () => {
  it('defaults to empty, so the publish server is used (#3)', () => {
    const schema = JSON.parse(
      fs.readFileSync(path.join(__dirname, '../../schema/plugin.json'), 'utf8')
    );
    expect(schema.properties.tableServers.default).toEqual([]);
  });
});

describe('GalyleoServers.resolvedTableServers', () => {
  it('uses the configured table servers when there are any', () => {
    const servers = new GalyleoServers();
    servers.publishServer = SERVICE;
    servers.tableServers = ['https://a.example.org', 'https://b.example.org'];
    expect(servers.resolvedTableServers).toEqual(servers.tableServers);
  });

  it('falls back to the publish server alone', () => {
    const servers = new GalyleoServers();
    servers.publishServer = ` ${SERVICE} `;
    expect(servers.resolvedTableServers).toEqual([SERVICE]);
  });

  it('is empty with no publish server and no table servers', () => {
    expect(new GalyleoServers().resolvedTableServers).toEqual([]);
  });
});

describe('resolveServers', () => {
  it("uses the environment's server and studio URL", async () => {
    const servers = new GalyleoServers();
    const env = {
      galyleoServer: SERVICE,
      galyleoStudioURL: `${SERVICE}/static/studio/`
    };
    await resolveServers(servers, settings(), async () => env, HUB);
    expect(servers.publishServer).toBe(SERVICE);
    expect(servers.studioURL).toBe(`${SERVICE}/static/studio/`);
    expect(servers.resolvedTableServers).toEqual([SERVICE]);
  });

  it('falls back to the Hub host and default studio with an empty environment', async () => {
    const servers = new GalyleoServers();
    await resolveServers(servers, settings(), async () => ({}), HUB);
    expect(servers.publishServer).toBe(SERVICE);
    expect(servers.studioURL).toBe(PAGES_STUDIO);
  });

  it('uses a manual publish server without consulting the environment', async () => {
    const servers = new GalyleoServers();
    const fetchEnv = jest.fn(async () => ({ galyleoServer: SERVICE }));
    const manual = 'http://localhost:5000';
    await resolveServers(
      servers,
      settings({ manualPublishServer: manual }),
      fetchEnv,
      HUB
    );
    expect(servers.publishServer).toBe(manual);
    expect(servers.studioURL).toBe(PAGES_STUDIO);
    expect(fetchEnv).not.toHaveBeenCalled();
  });

  it('keeps configured table servers', async () => {
    const servers = new GalyleoServers();
    const tables = ['https://tables.example.org'];
    await resolveServers(
      servers,
      settings({ tableServers: tables }),
      async () => ({}),
      HUB
    );
    expect(servers.resolvedTableServers).toEqual(tables);
  });

  it('has not set the publish server until the environment answers (#3)', async () => {
    const servers = new GalyleoServers();
    const env = deferred<Record<string, string>>();
    const done = resolveServers(servers, settings(), () => env.promise, HUB);
    await Promise.resolve();
    // This is the state the widget used to read after one microtask.
    expect(servers.publishServer).toBe('');
    env.resolve({ galyleoServer: SERVICE });
    await done;
    expect(servers.publishServer).toBe(SERVICE);
  });
});

describe('GalyleoServers.ready', () => {
  it('resolves only when markReady is called', async () => {
    const servers = new GalyleoServers();
    let isReady = false;
    void servers.ready.then(() => {
      isReady = true;
    });
    await Promise.resolve();
    expect(isReady).toBe(false);
    servers.markReady();
    await servers.ready;
    expect(isReady).toBe(true);
  });

  it('tolerates markReady being called twice', async () => {
    const servers = new GalyleoServers();
    servers.markReady();
    servers.markReady();
    await expect(servers.ready).resolves.toBeUndefined();
  });
});
