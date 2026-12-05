"""Validate the public website's contract with the shared edge network."""
import json
import subprocess
from pathlib import Path

compose = Path(__file__).resolve().parents[1] / "deploy/compose.yml"
project = json.loads(subprocess.check_output(["docker", "compose", "-f", compose, "config", "--format", "json"]))
assert project["name"] == "papyrus-website"
assert set(project["services"]) == {"website"}
assert project["networks"]["edge"]["external"] and project["networks"]["edge"]["name"] == "papyrus-edge"
site = project["services"]["website"]
assert not site.get("ports")
assert set(site["networks"]) == {"edge"} and "papyrus-website" in site["networks"]["edge"]["aliases"]
assert {volume["target"] for volume in site["volumes"]} == {"/srv/site", "/srv/status", "/etc/caddy/Caddyfile"}
assert all(volume["read_only"] for volume in site["volumes"])
