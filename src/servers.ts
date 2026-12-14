/**
 * Which Galyleo Service and table servers the studio should use, and when
 * that is known.
 *
 * The extension works this out at startup from its settings and the
 * server's /env endpoint, both asynchronous. A studio opened before that
 * finishes would get no servers (engageLively/galyleo-extension#3), so
 * GalyleoServers carries a `ready` promise the widget waits for.
 *
 * This module has no JupyterLab imports, so it can be tested on its own.
 */

/** The servers the studio is opened with. */
export class GalyleoServers {
  /** Configured studio URL; empty means the editor bundled with the extension. */
  studioURL = '';
  /** Base URL of the Galyleo Service that dashboards are published to. */
  publishServer = '';
  /** SDTP table server URLs from the settings; empty means use publishServer. */
  tableServers: string[] = [];
  /** Resolves once the servers have been worked out for the first time. */
  readonly ready: Promise<void>;
  private _markReady!: () => void;

  constructor() {
    this.ready = new Promise<void>(resolve => {
      this._markReady = resolve;
    });
  }

  /** Resolve `ready`. Calling it again does nothing. */
  markReady(): void {
    this._markReady();
  }

  /**
   * The table servers to offer: the configured ones, else the publish
   * server alone, else none.
   */
  get resolvedTableServers(): string[] {
    if (this.tableServers.length > 0) {
      return this.tableServers;
    }
    if (this.publishServer.trim()) {
      return [this.publishServer.trim()];
    }
    return [];
  }
}

/** The extension settings that decide the servers. */
export interface IServerSettings {
  /** The "publishServer" setting: an override for standalone use, or ''. */
  manualPublishServer: string;
  /** The "tableServers" setting. */
  tableServers: string[];
  /** The default of the "studioURL" setting. */
  defaultStudioURL: string;
}

/**
 * Work out the servers from the settings and the environment and store them
 * in `target`.
 *
 * The publish server is the "publishServer" setting if set; otherwise the
 * environment's galyleoServer; otherwise `${hubHost}/services/galyleo`. The
 * studio URL is the environment's galyleoStudioURL if the environment was
 * consulted and has one, else the setting's default.
 *
 * @param target - where the result is stored.
 * @param settings - the extension's current settings.
 * @param fetchEnv - returns the server's /env variables; must not reject
 *   (an unreachable /env should give {}).
 * @param hubHost - the Hub's origin, for the last-resort publish server.
 * @returns a promise that resolves once `target` is updated.
 *
 * Side effects: sets target.tableServers, publishServer and studioURL; calls
 * fetchEnv unless a manual publish server is set. Doesn't resolve
 * target.ready: the caller does that once, after the first call.
 */
export async function resolveServers(
  target: GalyleoServers,
  settings: IServerSettings,
  fetchEnv: () => Promise<Record<string, string>>,
  hubHost: string
): Promise<void> {
  target.tableServers = settings.tableServers;
  if (settings.manualPublishServer) {
    target.publishServer = settings.manualPublishServer;
    target.studioURL = settings.defaultStudioURL;
    return;
  }
  const env = await fetchEnv();
  target.publishServer = env['galyleoServer'] || `${hubHost}/services/galyleo`;
  target.studioURL = env['galyleoStudioURL'] || settings.defaultStudioURL;
}
