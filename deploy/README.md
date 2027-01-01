# Deployment

Every push to `main` goes live without any access to the server from outside. The server follows the branch `deploy` and pulls finished images.

1. The [pipeline](../.github/workflows/ci.yml) tests the folder that changed, `backend` or `frontend`, and builds its image. The image tag is the last commit that changed the folder.
2. It starts the production stack with these images and runs the [end-to-end tests](../e2e) in a real browser.
3. If that works, [`publish.sh`](publish.sh) writes [`compose.yaml`](compose.yaml) with the new image tags to the branch `deploy`.
4. The server checks this branch every few minutes and updates the stack when it has changed.

To undo a change, revert its commit on `main`.

Dependabot proposes updates of the libraries, the base images and PostgreSQL every week. New major versions of the frontend libraries are up to you, see [`dependabot.yml`](../.github/dependabot.yml). Merging such a pull request on GitHub is a push to `main` like any other.

## Set up the repository

These settings on GitHub are not part of the code, so a copy of the repository needs them again. In a fork, also replace `krystianschmidt/cashtrack` in [`ci.yml`](../.github/workflows/ci.yml) and [`compose.yaml`](compose.yaml).

1. Push `main`. The pipeline creates the images and the branch `deploy`. It needs no secrets.
2. Check that the packages `cashtrack/backend` and `cashtrack/frontend` of your account are public. Otherwise, the server cannot pull them without signing in.
3. Add a branch ruleset under *Settings > Rulesets*:

   | Field | Value |
   |---|---|
   | Enforcement status | *Active* |
   | Target branches | `main` and `deploy` |
   | Rules | only *Restrict deletions* and *Block force pushes* |

   Required pull requests or checks would keep the pipeline from writing to `deploy`.

4. Turn on these features under *Settings > Advanced Security*:

   | Feature | Purpose |
   |---|---|
   | *Private vulnerability reporting* | The form that [`SECURITY.md`](../SECURITY.md) leads to |
   | *Dependabot alerts* | Tells you about vulnerable libraries |
   | *CodeQL analysis* with the *Default* setup | Searches the code for vulnerabilities after every push and every week |

## Set up a server

You need Docker, [Portainer](https://www.portainer.io) and a reverse proxy for HTTPS that runs in a Docker network of its own.

1. Create a data folder with the subfolders `db` and `backup`.
2. Add the repository in Portainer under *Sources*:

   | Field | Value |
   |---|---|
   | Repository URL | `https://github.com/krystianschmidt/cashtrack` |
   | Authentication | off |
   | Enable polling | on |
   | Fetch interval | `5m` |

   Portainer only starts to poll after a deployment that has worked. If the first one fails, change the interval once afterwards.

3. Add a stack with the build method *Repository*:

   | Field | Value |
   |---|---|
   | Name | `cashtrack` |
   | Source | the one from step 2 |
   | Repository reference | `refs/heads/deploy` |
   | Compose path | `compose.yaml` |

   Portainer has no sources before version 2.43. There, the stack itself asks for the URL, and polling is part of *GitOps updates*.

4. Set the environment variables of the stack:

   | Variable | Default | Meaning |
   |---|---|---|
   | `DB_PASSWORD` | required | Password of the application for the database. It takes effect with the next update of the stack. |
   | `ENCRYPTION_KEY` | required | At least 32 random letters and digits, for example from a password manager. Keep them there as well, see [Backup](#backup). |
   | `DATA_DIR` | required | Full path of the data folder |
   | `PROXY_NETWORK` | `proxy` | Docker network of the reverse proxy |
   | `INTERNAL_SUBNET` | `10.28.10.0/24` | Subnet of the network between the containers. A firewall on the server has to allow it. |

5. Let the domain point to the reverse proxy, and forward it there to `http://cashtrack-frontend:8080`.
   - The proxy has to add the headers `X-Forwarded-For` and `X-Forwarded-Proto`, as most of them do by default.
   - If the domain only uses HTTPS, let the proxy also send the header `Strict-Transport-Security`.
   - Leave the cache of the proxy off. The web app tells browsers itself which files they can keep.
   - If nobody needs the application away from home, only allow addresses of your own network.
6. As long as there are no users, the container `cashtrack-backend` writes an invitation code to its log at every start. Register the administrator with it on `/auth/register`. Administrators invite everyone else on their profile page.
7. Let a tool like [Uptime Kuma](https://uptime.kuma.pet) tell you about failures:

   | Monitor | Target | Good |
   |---|---|---|
   | HTTP with a keyword, from a container in the network of the reverse proxy | `http://cashtrack-frontend:8080/api/actuator/health` | The answer contains `UP`. Without the database, it is `DOWN` with the status 503. |
   | Docker container | `cashtrack-backup` | `healthy`, see [Backup](#backup). Uptime Kuma needs version 2.1 to report `unhealthy` as a failure. |

8. Every update leaves the previous images behind. Delete them with a weekly task of a user who can use Docker. This command only affects images of cashtrack that are not in use and older than two weeks:

   ```bash
   docker image prune --all --force --filter "label=org.opencontainers.image.source=https://github.com/krystianschmidt/cashtrack" --filter "until=336h"
   ```

## Database

The container `cashtrack-prepare` runs before every new version and then stops. It creates the role `cashtrack_app` and a dump. The application signs in with this role, which owns the tables and has no other rights. It is also the right one to look at the data on the server:

```bash
docker exec -it cashtrack-db psql -U cashtrack_app cashtrack
```

The administrator of the database, `cashtrack`, has no password and can only sign in on the server itself. Only creating and deleting databases needs this role.

If the preparation fails, the new version does not start. The log of the container tells why.

## Backup

The container `cashtrack-backup` writes a dump of the database to the folder `backup` at every start and every night at 02:30. It restores each one into a temporary database to make sure that this works, and becomes `unhealthy` when there is no new dump for more than a day. Dumps are deleted after two weeks. Include this folder in the backup of the server, and leave out `db`: copies of a running database can be damaged.

The keys of the authenticator apps are encrypted with `ENCRYPTION_KEY`, so a stolen dump is not enough to sign in. This also means that a dump needs the same `ENCRYPTION_KEY` after it has been restored. If that is lost or changed, everyone has to set up their authenticator app again with their recovery code.

To restore a dump:

```bash
docker stop cashtrack-backend
docker exec cashtrack-backup sh -c "createdb -U cashtrack --owner cashtrack_app restored &&
  pg_restore --no-owner --exit-on-error --dbname restored /backup/<file> &&
  dropdb -U cashtrack cashtrack &&
  psql -U cashtrack -d postgres -c 'alter database restored rename to cashtrack'"
docker start --attach cashtrack-prepare
docker start cashtrack-backend
```

The current database is only dropped after the dump has been read completely. Everyone has to sign in again afterwards.

On a new server, set up the stack with the same `ENCRYPTION_KEY` and an empty folder `db`. `DB_PASSWORD` can be a new one. Then copy the dump to the folder `backup` and restore it in the same way.

## Lost authenticator app

The recovery code from the registration replaces a lost authenticator app. If that is lost as well, create a new one:

```bash
docker exec cashtrack-db psql -U cashtrack_app cashtrack -c "
  with created as (select gen_random_uuid()::text as code)
  update cashtrack.users set totp_recovery_code = encode(sha256(upper(replace(code, '-', ''))::bytea), 'hex')
  from created where username = '<username>' returning code"
```
