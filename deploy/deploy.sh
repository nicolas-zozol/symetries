#!/usr/bin/env bash
# Deploys the pushed HEAD to the Robusta machine of an environment: machine.sh downloads it from GitHub, serves it with the
# container `math` and deposits deploy/math.caddy in the shared Caddy. Then checks the page over https.
#   bash deploy/deploy.sh <recette|prod>
# Needs an AWS session on account 869935097969 (AWS_PROFILE=869935097969_AdministratorAccess after aws sso login).
set -euo pipefail

DEPLOY_DIR=$(cd "$(dirname "$0")" && pwd)
ACCOUNT=869935097969
REPO=nicolas-zozol/symetries
export AWS_DEFAULT_REGION=eu-west-3 AWS_REGION=eu-west-3 AWS_PAGER=""
POLL_DELAY=${DEPLOY_POLL_DELAY:-3}
WAIT_LIMIT=${DEPLOY_WAIT_LIMIT:-600}

log() { echo "$*" >&2; }
usage_error() { log "deploy.sh: $*"; exit 2; }
failure() { log "deploy.sh: $*"; exit 1; }

[ "$#" -eq 1 ] || usage_error "usage: deploy.sh <recette|prod>"
case "$1" in
  recette) MACHINE=robusta-recette-machine; HOST=machine.recette.robusta.build ;;
  prod) MACHINE=robusta-machine; HOST=machine.robusta.build ;;
  *) usage_error "unknown environment '$1', expected recette or prod" ;;
esac

cd "$DEPLOY_DIR/.."
git update-index -q --refresh || true
git diff-index --quiet HEAD -- || usage_error "tracked files are modified: commit or stash them"
npm run -s build >/dev/null
git diff --quiet -- dist || usage_error "dist/ differs from the sources: commit the build"
sha=$(git rev-parse HEAD)
git fetch -q origin
[ -n "$(git branch -r --contains "$sha")" ] || usage_error "$sha is not pushed: the machine downloads it from GitHub"

account=$(aws sts get-caller-identity --query Account --output text 2>/dev/null) || usage_error "no AWS session: aws sso login, then export AWS_PROFILE"
[ "$account" = "$ACCOUNT" ] || usage_error "AWS account $account, expected $ACCOUNT"

instances=$(aws ec2 describe-instances --filters "Name=tag:Name,Values=$MACHINE" "Name=instance-state-name,Values=running" \
  --query 'Reservations[].Instances[].InstanceId' --output text) || usage_error "describe-instances failed"
set -- $instances
[ "$#" -eq 1 ] || usage_error "$# running instances tagged Name=$MACHINE, expected exactly 1"
instance_id=$1

payload=$(
  printf "SHA='%s'\nREPO='%s'\nSITE_FILE_B64='%s'\n" "$sha" "$REPO" "$(base64 < deploy/math.caddy | tr -d '\n')"
  cat deploy/machine.sh
)
encoded=$(printf '%s' "$payload" | base64 | tr -d '\n')
log "sending ${sha:0:12} to $MACHINE ($instance_id)"
command_id=$(aws ssm send-command --instance-ids "$instance_id" --document-name AWS-RunShellScript \
  --parameters "{\"commands\":[\"echo $encoded | base64 -d | bash\"],\"executionTimeout\":[\"600\"]}" \
  --query Command.CommandId --output text) || failure "send-command failed"

started=$SECONDS
while true; do
  [ $((SECONDS - started)) -le "$WAIT_LIMIT" ] || failure "no final status of command $command_id within ${WAIT_LIMIT}s"
  result=$(aws ssm get-command-invocation --command-id "$command_id" --instance-id "$instance_id" --output json 2>/dev/null) || result=""
  status=$(printf '%s' "$result" | jq -r '.Status // empty' 2>/dev/null || true)
  case "$status" in
    Success | Failed | Cancelled | TimedOut | DeliveryTimedOut | ExecutionTimedOut | Undeliverable | Terminated | InvalidPlatform | AccessDenied | LimitExceeded) break ;;
  esac
  sleep "$POLL_DELAY"
done
printf '%s' "$result" | jq -j '.StandardOutputContent // ""' >&2
printf '%s' "$result" | jq -j '.StandardErrorContent // ""' >&2
code=$(printf '%s' "$result" | jq -r '.ResponseCode // -1')
[ "$status" = Success ] && [ "$code" = 0 ] || failure "the machine reported $status, exit code $code"

# Caddy may need a few seconds for the certificate of a new host
expected=$(shasum -a 256 < dist/index.html | cut -d' ' -f1)
url="https://$HOST/math/symetries/"
for _ in $(seq 1 30); do
  got=$(curl -fsS --max-time 10 "$url" 2>/dev/null | shasum -a 256 | cut -d' ' -f1) || got=""
  [ "$got" = "$expected" ] && { log "$url serves ${sha:0:12}"; exit 0; }
  sleep 2
done
failure "$url does not serve dist/index.html of ${sha:0:12}"
