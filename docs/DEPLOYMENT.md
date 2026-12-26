# Website deployment

The website runs in the `papyrus-website` Compose project on the Hetzner VM.
The shared edge proxy accepts traffic on ports 80 and 443, redirects
`www.papyrus-reader.com` to [papyrus-reader.com](https://papyrus-reader.com)
and routes requests to `papyrus-website:8080` over the external
`papyrus-edge` Docker network.

The website container publishes no host ports and has no access to the
app's private network or files. The Flutter app runs separately at
[app.papyrus-reader.com](https://app.papyrus-reader.com). Each project can
deploy independently without restarting the shared proxy.

## Prepare the host

First provision the proxy and its network using the
[shared edge guide](https://github.com/PapyrusReader/client/blob/development/observability/edge/README.md).
An administrator then sets up the website under `/srv/apps/papyrus-website`.

1. Copy [compose.yml](../deploy/compose.yml) and [Caddyfile](../deploy/Caddyfile)
   into that directory.
2. Create the `site/` directory and give the dedicated `papyrus-website`
   upload account ownership of it. The account needs neither sudo nor Docker
   access. The container mounts `site/` read-only.
3. Install the first static build under `site/releases/<commit>/`, with
   `index.html` at the root of that directory. Create `site/current` as a
   relative symlink to `releases/<commit>`.
4. Install the status monitor below before starting the website so its data
   directory exists for the read-only mount.

## Install the status monitor

Copy [collect-status.py](../deploy/collect-status.py) to
`/srv/apps/papyrus-website/collect-status.py`. Install
[papyrus-status.service](../deploy/papyrus-status.service) and
[papyrus-status.timer](../deploy/papyrus-status.timer) in
`/etc/systemd/system/`. As an administrator, run the collector once and
enable the timer.

```sh
systemctl daemon-reload
systemctl start papyrus-status.service
systemctl enable --now papyrus-status.timer
```

The timer runs shortly after boot and every four hours thereafter, even
when nobody visits the site. The service checks API health and sync readiness,
then atomically replaces `/var/lib/papyrus-status/status.json` with the results
and completion time.

Caddy embeds the saved snapshot in the [status page](https://papyrus-reader.com/status/)
so visitors see the last completed check. An open tab reads `/status.json`
after the next check is due, allowing 30 seconds for the public cache to
expire. Hidden tabs wait until they become visible. Neither request probes
the services.

A failed probe produces **Service disruption**. If the snapshot is missing,
invalid or at least 4 hours and 15 minutes old, the page shows **Status
unavailable** and retries the saved file after 15 minutes. This is expected
under `npm run dev` without a local snapshot. The monitor reports current
health only. It does not record uptime history or test user accounts.

### Updating an existing monitor

Publish the updated site before extending the interval because older pages
treat snapshots as stale after three minutes. The static release does not
install host configuration. Copy the updated Caddyfile and timer to the
locations above, then run these commands from `/srv/apps/papyrus-website`
as an administrator.

```sh
docker compose up -d --force-recreate --wait website
systemctl daemon-reload
systemctl restart papyrus-status.timer
systemctl list-timers papyrus-status.timer
```

Check the next run time and confirm that reloading the status page between
checks preserves the `checked_at` timestamp from `/status.json`.

## Start the website

From `/srv/apps/papyrus-website`, start the website container with the
installed configuration.

```sh
docker compose -f compose.yml up -d --wait
```

Use the same command when adding the monitor mount to an existing deployment.
This updates only the website project. Caddy compresses text responses and
caches assets with content hashes for one year. Browsers revalidate HTML
and unversioned assets on each visit.

## Configure GitHub Actions

Restrict the repository's `production` environment to deployments from
`master`. The [release workflow](../.github/workflows/release.yml) reads
the following settings from that environment.

| Setting | Kind | Value |
| --- | --- | --- |
| `WEBSITE_SSH_HOST` | Variable | Hetzner server address |
| `WEBSITE_SSH_USER` | Variable | Dedicated `papyrus-website` account |
| `WEBSITE_SSH_KNOWN_HOSTS` | Variable | SSH host key verified through the administrator connection |
| `WEBSITE_SSH_PRIVATE_KEY` | Secret | Dedicated website upload key |

## Activate a release or roll back

During a [website release](RELEASING.md), the installer checks the archive
checksum, build revision and required assets. It then atomically switches
`site/current` to `releases/<commit>`, keeping earlier releases available.

To roll back, point `site/current` at the relative path of a previous
release. Check the revision in [version.json](https://papyrus-reader.com/version.json)
to confirm which build is live. Neither deployment nor rollback requires
a container restart.
