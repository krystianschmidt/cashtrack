# Deployment

Every push to `main` goes live without any access to the server from outside. The server follows the branch `deploy` and pulls finished images.

1. The [pipeline](../.github/workflows/ci.yml) tests the folder that changed, `backend` or `frontend`, and builds its image. The image tag is the last commit that changed the folder.
2. It starts the production stack with these images and runs [`smoke-test.sh`](smoke-test.sh) against it.
3. If that works, [`publish.sh`](publish.sh) writes [`compose.yaml`](compose.yaml) with the new image tags to the branch `deploy`.
4. The server checks this branch every few minutes and updates the stack when it has changed.

To undo a change, revert its commit on `main`.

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

3. Add a stack with the build method *Repository*:

   | Field | Value |
   |---|---|
   | Source | the one from step 2 |
   | Repository reference | `refs/heads/deploy` |
   | Compose path | `compose.yaml` |

   Portainer has no sources before version 2.43. There, the stack itself asks for the URL, and polling is part of *GitOps updates*.

4. Set the environment variables of the stack:

   | Variable | Default | Meaning |
   |---|---|---|
   | `DB_PASSWORD` | required | Password of the database. It is set when the database is created, changing it here later is not enough. |
   | `DATA_DIR` | required | Full path of the data folder |
   | `PROXY_NETWORK` | `proxy` | Docker network of the reverse proxy |
   | `INTERNAL_SUBNET` | `10.28.10.0/24` | Subnet of the network between the containers. A firewall on the server has to allow it. |

5. Forward the domain in the reverse proxy to `http://cashtrack-frontend:8080`.

## Backup

The container `cashtrack-backup` writes a dump of the database to the folder `backup` at every start and every night at 02:30. It deletes dumps after two weeks. Include this folder in the backup of the server, and leave out `db`: copies of a running database can be damaged.

To restore a dump:

```bash
docker stop cashtrack-backend
docker exec cashtrack-backup pg_restore --clean --if-exists --dbname cashtrack /backup/<file>
docker start cashtrack-backend
```
