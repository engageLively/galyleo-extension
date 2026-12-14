# galyleo_extension

[![Github Actions Status](https://github.com/engageLively/galyleo-extension/workflows/Build/badge.svg)](https://github.com/engageLively/galyleo-extension/actions/workflows/build.yml)

A JupyterLab extension to integrate the Galyleo Dashboard Editor.
The Galyleo Dashboard Editor offers drag-and-drop creation of
interactive dashboards and visualizations, with one-click publication to the web.

## Requirements

- JupyterLab >= 4.0.0
- Jupyter Server >= 2.0 (uses `_load_jupyter_server_extension` API)

## Server extension: `/env` endpoint

The package also installs a Jupyter Server extension that exposes a single endpoint:

```
GET {base_url}/env
```

Response:

```json
{
  "galyleoServer": "https://hub.example.com/services/galyleo",
  "galyleoStudioURL": "https://hub.example.com/services/galyleo/static/studio/",
  "host": "hub.example.com",
  "protocol": "https",
  "base_url": "/user/alice/"
}
```

The JupyterLab frontend calls this at startup to locate the galyleo service and the React
editor. `galyleoStudioURL` is injected into the singleuser pod as `GALYLEO_STUDIO_URL` via
the JupyterHub Helm config — this is how the deployment controls which editor URL is used.

The extension is auto-enabled via
`jupyter_config/jupyter_server_config.d/galyleo_extension.json`, which is included in the
wheel. No manual `jupyter server extension enable` step is needed after `pip install`.

## Install

To install the extension, execute:

```bash
pip install galyleo_extension
```

## Uninstall

To remove the extension, execute:

```bash
pip uninstall galyleo_extension
```

## Contributing

### Development install

Note: You will need NodeJS to build the extension package.

The `jlpm` command is JupyterLab's pinned version of
[yarn](https://yarnpkg.com/) that is installed with JupyterLab. You may use
`yarn` or `npm` in lieu of `jlpm` below.

```bash
# Clone the repo to your local environment
# Change directory to the galyleo_extension directory
# Install package in development mode
pip install -e "."
# Link your development version of the extension with JupyterLab
jupyter labextension develop . --overwrite
# Rebuild extension Typescript source after making changes
jlpm build
```

You can watch the source directory and run JupyterLab at the same time in different terminals to watch for changes in the extension's source and automatically rebuild the extension.

```bash
# Watch the source directory in one terminal, automatically rebuilding when needed
jlpm watch
# Run JupyterLab in another terminal
jupyter lab
```

With the watch command running, every saved change will immediately be built locally and available in your running JupyterLab. Refresh JupyterLab to load the change in your browser (you may need to wait several seconds for the extension to be rebuilt).

By default, the `jlpm build` command generates the source maps for this extension to make it easier to debug using the browser dev tools. To also generate source maps for the JupyterLab core extensions, you can run the following command:

```bash
jupyter lab build --minimize=False
```

### Development uninstall

```bash
pip uninstall galyleo_extension
```

In development mode, you will also need to remove the symlink created by `jupyter labextension develop`
command. To find its location, you can run `jupyter labextension list` to figure out where the `labextensions`
folder is located. Then you can remove the symlink named `galyleo_extension` within that folder.

### Packaging the extension

See [RELEASE](RELEASE.md)
